import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { ok } from '../utils/apiResponse';
import { accountService } from '../services/account.service';
import { sessionUserId, toAuthUser } from '../middleware/auth';
import type { SharingUpdateInput } from '../validators/account.validator';
import type { UpgradeInput } from '../validators/auth.validator';

/** Works signed in (your own username counts as available) or not (the signup form). */
export const checkUsername = asyncHandler(async (req: Request, res: Response) => {
  const username = req.params.username as string;
  return ok(res, { username, available: await accountService.usernameAvailable(sessionUserId(req), username) });
});

/** Choose monthly or yearly (simulated checkout) — from the trial, after it ends, or to switch. */
export const upgrade = asyncHandler(async (req: Request, res: Response) => {
  const user = await accountService.upgrade(req.user!.id, req.body as UpgradeInput);
  return ok(res, toAuthUser(user));
});

/** Schedule a Monthly ↔ Yearly switch for the next renewal (or clear one). */
export const changePlan = asyncHandler(async (req: Request, res: Response) => {
  const user = await accountService.changePlan(req.user!.id, (req.body as { plan: 'monthly' | 'yearly' }).plan);
  return ok(res, toAuthUser(user));
});

export const cancelSubscription = asyncHandler(async (req: Request, res: Response) => {
  return ok(res, toAuthUser(await accountService.cancel(req.user!.id)));
});

export const resumeSubscription = asyncHandler(async (req: Request, res: Response) => {
  return ok(res, toAuthUser(await accountService.resume(req.user!.id)));
});

/** Onboarding: the profession the builder tailors designs to. Returns the updated session user. */
export const setProfession = asyncHandler(async (req: Request, res: Response) => {
  const user = await accountService.setProfession(req.user!.id, (req.body as { profession: string }).profession);
  return ok(res, toAuthUser(user));
});

/** Username and public/private — returns the updated session user. */
export const updateSharing = asyncHandler(async (req: Request, res: Response) => {
  const user = await accountService.updateSharing(req.user!.id, req.body as SharingUpdateInput);
  return ok(res, toAuthUser(user));
});
