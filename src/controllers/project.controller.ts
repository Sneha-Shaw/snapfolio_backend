import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { ok, created } from '../utils/apiResponse';
import { AppError } from '../utils/AppError';
import { projectService } from '../services/project.service';
import { storageService } from '../services/storage.service';
import { paginationQuery } from '../validators/common';
import type { ProjectCreateInput, ProjectUpdateInput, reorderSchema } from '../validators/project.validator';
import type { z } from 'zod';

export const listPublicProjects = asyncHandler(async (_req: Request, res: Response) => {
  const items = await projectService.listPublic();
  return ok(res, items);
});

export const getPublicProject = asyncHandler(async (req: Request, res: Response) => {
  const item = await projectService.getBySlugPublic(req.params.slug as string);
  return ok(res, item);
});

export const listAdminProjects = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit } = paginationQuery.parse(req.query);
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;
  const published =
    req.query.published === 'true' ? true : req.query.published === 'false' ? false : undefined;

  const result = await projectService.listAdmin({ search, published, page, limit });
  return ok(res, result.items, { total: result.total, page: result.page, limit: result.limit, pages: result.pages });
});

export const getAdminProject = asyncHandler(async (req: Request, res: Response) => {
  const item = await projectService.getByIdAdmin(req.params.id as string);
  return ok(res, item);
});

export const createProject = asyncHandler(async (req: Request, res: Response) => {
  const item = await projectService.create(req.body as ProjectCreateInput);
  return created(res, item);
});

export const updateProject = asyncHandler(async (req: Request, res: Response) => {
  const item = await projectService.update(req.params.id as string, req.body as ProjectUpdateInput);
  return ok(res, item);
});

export const deleteProject = asyncHandler(async (req: Request, res: Response) => {
  await projectService.remove(req.params.id as string);
  return ok(res, { id: req.params.id });
});

export const reorderProjects = asyncHandler(async (req: Request, res: Response) => {
  const { items } = req.body as z.infer<typeof reorderSchema>;
  await projectService.reorder(items);
  return ok(res, { message: 'Order updated' });
});

/** Accepts a single multipart image and returns its stored URL/metadata — used by the admin uploader before the image is attached to a project's thumbnail/gallery array. */
export const uploadProjectImage = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) throw AppError.badRequest('No image file provided');
  const result = await storageService.uploadImage(req.file.buffer, req.file.originalname);
  return created(res, result);
});

export const deleteProjectImage = asyncHandler(async (req: Request, res: Response) => {
  // publicId can contain "/" (Cloudinary folder prefixes), so it travels as a
  // query param rather than a path segment.
  const publicId = typeof req.query.publicId === 'string' ? req.query.publicId : '';
  if (!publicId) throw AppError.badRequest('publicId is required');
  await storageService.deleteImage(publicId);
  return ok(res, { publicId });
});
