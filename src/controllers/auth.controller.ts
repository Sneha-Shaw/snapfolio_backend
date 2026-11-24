import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { ok, created } from '../utils/apiResponse';
import { AppError } from '../utils/AppError';
import { authService } from '../services/auth.service';
import { signToken, toAuthUser } from '../middleware/auth';
import { PLANS } from '../config/plans';
import { env, isProd } from '../config/env';
import type { LoginInput, SubscribeInput } from '../validators/auth.validator';
import type { AdminUserDoc } from '../models/AdminUser';

const cookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: env.COOKIE_SAMESITE,
  domain: env.COOKIE_DOMAIN || undefined,
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function startSession(res: Response, user: AdminUserDoc) {
  const token = signToken({ sub: user.id, email: user.email, name: user.name, role: user.role });
  res.cookie(env.COOKIE_NAME, token, cookieOptions);
}

export const login = asyncHandler(async (req: Request, res: Response) => {
  const user = await authService.validateCredentials(req.body as LoginInput);
  startSession(res, user);
  return ok(res, toAuthUser(user));
});

/** Takes a plan and signs the new account straight in. */
export const subscribe = asyncHandler(async (req: Request, res: Response) => {
  const user = await authService.subscribe(req.body as SubscribeInput);
  startSession(res, user);
  return created(res, toAuthUser(user));
});

export const listPlans = asyncHandler(async (_req: Request, res: Response) => {
  return ok(res, PLANS);
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie(env.COOKIE_NAME, { ...cookieOptions, maxAge: undefined });
  return ok(res, { message: 'Logged out' });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw AppError.unauthorized('Not authenticated');
  return ok(res, req.user);
});
