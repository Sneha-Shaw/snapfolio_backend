import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { AdminUser } from '../models/AdminUser';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { requireAuth, sessionUserId } from './auth';
import { subscriptionState } from '../utils/subscription';

let siteOwner: string | undefined;

/**
 * The account portfolio-site renders: SITE_OWNER_EMAIL, else the oldest
 * super admin (the one created with `create:admin`). Undefined when there is none.
 */
export async function findSiteOwnerId(): Promise<string | undefined> {
  if (siteOwner) return siteOwner;
  const user = env.SITE_OWNER_EMAIL
    ? await AdminUser.findOne({ email: env.SITE_OWNER_EMAIL.toLowerCase() })
    : await AdminUser.findOne({ role: 'super_admin' }).sort({ createdAt: 1 });
  siteOwner = user?.id;
  return siteOwner;
}

/**
 * Picks whose portfolio a read returns:
 *   - `?scope=mine` (the builder's admin): the signed-in account's — 401 without a session;
 *   - `?site=<username>` (a shared link): that account's, if they made it public
 *     or the request is from the owner themselves (so they can check it first);
 *   - otherwise (portfolio-site): the site owner's.
 */
export const resolveOwner = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (req.query.scope === 'mine') {
    requireAuth(req, res, next);
    return;
  }
  if (typeof req.query.site === 'string') {
    const user = await AdminUser.findOne({ username: req.query.site.toLowerCase(), isActive: true });
    // One message for "no such user" and "not public" — don't reveal which accounts exist.
    const isOwner = sessionUserId(req) === user?.id;
    // Not public, or the plan has lapsed: only the owner can still see it.
    if (!user || (!isOwner && (!user.portfolioPublic || !subscriptionState(user).active))) throw AppError.notFound('This portfolio isn’t public');
    req.ownerId = user.id;
    next();
    return;
  }
  const owner = await findSiteOwnerId();
  if (!owner) throw AppError.notFound('Portfolio not found');
  req.ownerId = owner;
  next();
});

/** The owner set by `requireAuth` or `resolveOwner`. */
export function ownerOf(req: Request): string {
  if (!req.ownerId) throw AppError.unauthorized('Authentication required');
  return req.ownerId;
}
