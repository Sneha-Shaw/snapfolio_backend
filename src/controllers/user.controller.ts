import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { ok } from '../utils/apiResponse';
import { userService } from '../services/user.service';

export const listUsers = asyncHandler(async (_req: Request, res: Response) => {
  const { items, summary } = await userService.list();
  return ok(res, items, summary);
});

export const updateUser = asyncHandler(async (req: Request, res: Response) => {
  const { isActive } = req.body as { isActive: boolean };
  return ok(res, await userService.setActive(req.user!.id, req.params.id as string, isActive));
});
