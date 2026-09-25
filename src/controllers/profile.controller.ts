import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { ok } from '../utils/apiResponse';
import { profileService } from '../services/profile.service';
import type { ProfileUpdateInput } from '../validators/profile.validator';

export const getProfile = asyncHandler(async (_req: Request, res: Response) => {
  return ok(res, await profileService.get());
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  return ok(res, await profileService.update(req.body as ProfileUpdateInput));
});
