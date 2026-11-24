import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { ownerOf } from '../middleware/owner';
import { ok, created } from '../utils/apiResponse';
import { experienceService } from '../services/experience.service';
import type { ExperienceCreateInput } from '../validators/experience.validator';

export const listExperience = asyncHandler(async (req: Request, res: Response) => {
  return ok(res, await experienceService.list(ownerOf(req)));
});

export const getExperience = asyncHandler(async (req: Request, res: Response) => {
  return ok(res, await experienceService.getById(ownerOf(req), req.params.id as string));
});

export const createExperience = asyncHandler(async (req: Request, res: Response) => {
  return created(res, await experienceService.create(ownerOf(req), req.body as ExperienceCreateInput));
});

export const updateExperience = asyncHandler(async (req: Request, res: Response) => {
  return ok(res, await experienceService.update(ownerOf(req), req.params.id as string, req.body as Partial<ExperienceCreateInput>));
});

export const deleteExperience = asyncHandler(async (req: Request, res: Response) => {
  await experienceService.remove(ownerOf(req), req.params.id as string);
  return ok(res, { id: req.params.id });
});
