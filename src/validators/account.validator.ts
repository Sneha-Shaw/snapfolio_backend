import { z } from 'zod';
import { USERNAME_PATTERN } from '../utils/username';
import { PAID_PLAN_IDS } from '../config/plans';

export const username = z
  .string()
  .trim()
  .toLowerCase()
  .regex(USERNAME_PATTERN, 'Use 3–30 lowercase letters, numbers and single hyphens (not at the start or end)');

export const sharingUpdateSchema = z
  .object({ username: username.optional(), portfolioPublic: z.boolean().optional() })
  .refine((v) => v.username !== undefined || v.portfolioPublic !== undefined, 'Nothing to update');

export { upgradeSchema } from './auth.validator';

export const changePlanSchema = z.object({ plan: z.enum(PAID_PLAN_IDS) });

export const professionSchema = z.object({ profession: z.string().trim().min(1, 'Choose a profession').max(80) });

export const usernameParamSchema = z.object({ username });

export type SharingUpdateInput = z.infer<typeof sharingUpdateSchema>;
