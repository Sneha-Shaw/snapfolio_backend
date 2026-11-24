import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { cloudinary } from '../config/cloudinary';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';
import { Project } from '../models/Project';
import { Profile } from '../models/Profile';

export interface UploadedImage {
  url: string;
  publicId: string;
  width?: number;
  height?: number;
}

const LOCAL_UPLOAD_DIR = path.resolve(__dirname, '../../uploads');
const LOCAL_URL_PREFIX = '/uploads';

async function ensureLocalDir() {
  await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
}

/**
 * Thin abstraction over "where do project images live". Cloudinary is the
 * production driver; "local" lets the whole app run with zero third-party
 * credentials during development (files are written under server/uploads
 * and served statically — see server.ts).
 */
export const storageService = {
  driver: env.STORAGE_DRIVER,

  /** Files are namespaced by owner so `ownsImage` can recognise fresh, not-yet-attached uploads. */
  async uploadImage(owner: string, buffer: Buffer, originalName: string): Promise<UploadedImage> {
    if (env.STORAGE_DRIVER === 'cloudinary') {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: `${env.CLOUDINARY_FOLDER}/${owner}`, resource_type: 'image' },
          (error, result) => {
            if (error || !result) return reject(AppError.badRequest(error?.message ?? 'Image upload failed'));
            resolve({ url: result.secure_url, publicId: result.public_id, width: result.width, height: result.height });
          }
        );
        stream.end(buffer);
      });
    }

    // local driver
    await ensureLocalDir();
    const ext = path.extname(originalName) || '.jpg';
    const publicId = `${owner}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
    const filename = `${publicId}${ext}`;
    await fs.writeFile(path.join(LOCAL_UPLOAD_DIR, filename), buffer);
    return { url: `${env.API_URL}${LOCAL_URL_PREFIX}/${filename}`, publicId: filename };
  },

  /** True if `publicId` was uploaded by, or is attached to a project/profile of, this account. */
  async ownsImage(owner: string, publicId: string): Promise<boolean> {
    const prefix = env.STORAGE_DRIVER === 'cloudinary' ? `${env.CLOUDINARY_FOLDER}/${owner}/` : `${owner}-`;
    if (publicId.startsWith(prefix)) return true;
    const [inProject, inProfile] = await Promise.all([
      Project.exists({ owner, $or: [{ 'thumbnail.publicId': publicId }, { 'images.publicId': publicId }] }),
      Profile.exists({ owner, 'profileImage.publicId': publicId }),
    ]);
    return Boolean(inProject || inProfile);
  },

  async deleteImage(publicId: string): Promise<void> {
    if (!publicId) return;
    if (env.STORAGE_DRIVER === 'cloudinary') {
      await cloudinary.uploader.destroy(publicId).catch(() => undefined);
      return;
    }
    // basename() keeps a crafted id like `x/../../src/app.ts` inside the uploads dir.
    await fs.unlink(path.join(LOCAL_UPLOAD_DIR, path.basename(publicId))).catch(() => undefined);
  },
};
