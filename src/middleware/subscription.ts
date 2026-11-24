import type { NextFunction, Request, Response } from 'express';
import { AdminUser } from '../models/AdminUser';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { subscriptionState } from '../utils/subscription';
import { sessionUserId } from './auth';

/**
 * Changes need a live plan: once the free trial (or a canceled plan) ends, the
 * account can still sign in, read its data and choose a plan — but not edit or
 * publish. Reads pass through; requests without a session are left for
 * requireAuth to reject.
 */
export const requireActivePlanForWrites = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return next();
  const id = sessionUserId(req);
  if (!id) return next();
  const user = await AdminUser.findById(id);
  if (user) {
    const state = subscriptionState(user);
    if (!state.active) {
      const what = state.plan === 'trial' ? 'Your free trial has ended' : 'Your plan has ended';
      throw new AppError(`${what} — choose a plan to keep editing your portfolio`, 402);
    }
  }
  next();
});
