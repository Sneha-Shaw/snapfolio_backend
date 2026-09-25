import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { cloudinary } from '../config/cloudinary';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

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

  async uploadImage(buffer: Buffer, originalName: string): Promise<UploadedImage> {
    if (env.STORAGE_DRIVER === 'cloudinary') {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: env.CLOUDINARY_FOLDER, resource_type: 'image' },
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
    const publicId = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
    const filename = `${publicId}${ext}`;
    await fs.writeFile(path.join(LOCAL_UPLOAD_DIR, filename), buffer);
    return { url: `${env.API_URL}${LOCAL_URL_PREFIX}/${filename}`, publicId: filename };
  },

  async deleteImage(publicId: string): Promise<void> {
    if (!publicId) return;
    if (env.STORAGE_DRIVER === 'cloudinary') {
      await cloudinary.uploader.destroy(publicId).catch(() => undefined);
      return;
    }
    await fs.unlink(path.join(LOCAL_UPLOAD_DIR, publicId)).catch(() => undefined);
  },
};
