import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { ok, created } from '../utils/apiResponse';
import { educationService } from '../services/education.service';
import type { EducationCreateInput } from '../validators/education.validator';

export const listEducation = asyncHandler(async (_req: Request, res: Response) => {
  return ok(res, await educationService.list());
});

export const getEducation = asyncHandler(async (req: Request, res: Response) => {
  return ok(res, await educationService.getById(req.params.id as string));
});

export const createEducation = asyncHandler(async (req: Request, res: Response) => {
  return created(res, await educationService.create(req.body as EducationCreateInput));
});

export const updateEducation = asyncHandler(async (req: Request, res: Response) => {
  return ok(res, await educationService.update(req.params.id as string, req.body as Partial<EducationCreateInput>));
});

export const deleteEducation = asyncHandler(async (req: Request, res: Response) => {
  await educationService.remove(req.params.id as string);
  return ok(res, { id: req.params.id });
});
