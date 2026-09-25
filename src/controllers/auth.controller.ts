import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { ok } from '../utils/apiResponse';
import { AppError } from '../utils/AppError';
import { authService } from '../services/auth.service';
import { signToken } from '../middleware/auth';
import { env, isProd } from '../config/env';
import type { LoginInput } from '../validators/auth.validator';

const cookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: env.COOKIE_SAMESITE,
  domain: env.COOKIE_DOMAIN || undefined,
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export const login = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as LoginInput;
  const user = await authService.validateCredentials(body);
  const token = signToken({ sub: user.id, email: user.email, name: user.name, role: 'admin' });

  res.cookie(env.COOKIE_NAME, token, cookieOptions);
  return ok(res, { id: user.id, name: user.name, email: user.email, role: 'admin' });
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie(env.COOKIE_NAME, { ...cookieOptions, maxAge: undefined });
  return ok(res, { message: 'Logged out' });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw AppError.unauthorized('Not authenticated');
  return ok(res, req.user);
});
