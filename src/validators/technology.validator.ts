import { z } from 'zod';
import { TECH_CATEGORIES } from '../models/Technology';

export const technologyCreateSchema = z.object({
  name: z.string().min(1).max(60),
  slug: z
    .string()
    .min(1)
    .max(60)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase, alphanumeric, and hyphen-separated')
    .optional(),
  icon: z.string().min(1).max(60).optional(),
  category: z.enum(TECH_CATEGORIES).default('tooling'),
  documentationUrl: z.string().url().or(z.literal('')).default(''),
  enabled: z.boolean().default(true),
  displayOrder: z.number().int().default(0),
});

export const technologyUpdateSchema = technologyCreateSchema.partial();

export type TechnologyCreateInput = z.infer<typeof technologyCreateSchema>;
export type TechnologyUpdateInput = z.infer<typeof technologyUpdateSchema>;
