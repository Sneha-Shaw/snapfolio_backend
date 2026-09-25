import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { ok, created } from '../utils/apiResponse';
import { socialLinkService } from '../services/socialLink.service';
import type { SocialLinkCreateInput } from '../validators/socialLink.validator';

export const listSocialLinks = asyncHandler(async (req: Request, res: Response) => {
  // GET is unauthenticated (public site needs it), so the admin panel opts
  // into seeing disabled links via ?all=1 rather than via req.user.
  const includeDisabled = req.query.all === '1';
  return ok(res, await socialLinkService.list(includeDisabled));
});

export const createSocialLink = asyncHandler(async (req: Request, res: Response) => {
  return created(res, await socialLinkService.create(req.body as SocialLinkCreateInput));
});

export const updateSocialLink = asyncHandler(async (req: Request, res: Response) => {
  return ok(res, await socialLinkService.update(req.params.id as string, req.body as Partial<SocialLinkCreateInput>));
});

export const deleteSocialLink = asyncHandler(async (req: Request, res: Response) => {
  await socialLinkService.remove(req.params.id as string);
  return ok(res, { id: req.params.id });
});
