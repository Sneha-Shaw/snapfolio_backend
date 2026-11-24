import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { ownerOf } from '../middleware/owner';
import { ok } from '../utils/apiResponse';
import { profileService } from '../services/profile.service';
import type { ProfileUpdateInput } from '../validators/profile.validator';

export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  return ok(res, await profileService.get(ownerOf(req)));
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  return ok(res, await profileService.update(ownerOf(req), req.body as ProfileUpdateInput));
});
