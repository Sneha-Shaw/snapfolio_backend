import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';
import { AdminUser } from '../models/AdminUser';
import { asyncHandler } from '../utils/asyncHandler';

interface AccessTokenPayload {
  sub: string;
  email: string;
  name: string;
  role: 'admin';
}

export function signToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] });
}

/** Requires a valid session cookie; attaches `req.user`. Rejects with 401 otherwise. */
export const requireAuth = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  const token = req.cookies?.[env.COOKIE_NAME];
  if (!token) throw AppError.unauthorized('Authentication required');

  let payload: AccessTokenPayload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET) as AccessTokenPayload;
  } catch {
    throw AppError.unauthorized('Session expired or invalid');
  }

  // Re-check the account on every request so a deactivated admin is locked out immediately.
  const user = await AdminUser.findById(payload.sub);
  if (!user || !user.isActive) throw AppError.unauthorized('Account is no longer active');

  req.user = { id: user.id, email: user.email, name: user.name, role: 'admin' };
  next();
});

export const requireRole =
  (...roles: Array<'admin'>) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(AppError.forbidden('You do not have permission to perform this action'));
    }
    next();
  };
