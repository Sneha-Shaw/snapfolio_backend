import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { ownerOf } from '../middleware/owner';
import { ok, created } from '../utils/apiResponse';
import { technologyService } from '../services/technology.service';
import type { TechnologyCreateInput, TechnologyUpdateInput } from '../validators/technology.validator';

export const listTechnologies = asyncHandler(async (req: Request, res: Response) => {
  // GET is unauthenticated (public site needs it); the admin UI opts into
  // seeing disabled technologies via ?all=1.
  const includeDisabled = req.query.all === '1' && Boolean(req.user);
  const items = await technologyService.list(ownerOf(req), includeDisabled);
  return ok(res, items);
});

export const getTechnology = asyncHandler(async (req: Request, res: Response) => {
  const item = await technologyService.getById(ownerOf(req), req.params.id as string);
  return ok(res, item);
});

export const createTechnology = asyncHandler(async (req: Request, res: Response) => {
  const item = await technologyService.create(ownerOf(req), req.body as TechnologyCreateInput);
  return created(res, item);
});

export const updateTechnology = asyncHandler(async (req: Request, res: Response) => {
  const item = await technologyService.update(ownerOf(req), req.params.id as string, req.body as TechnologyUpdateInput);
  return ok(res, item);
});

export const deleteTechnology = asyncHandler(async (req: Request, res: Response) => {
  await technologyService.remove(ownerOf(req), req.params.id as string);
  return ok(res, { id: req.params.id });
});
