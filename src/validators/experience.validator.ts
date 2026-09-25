import { z } from 'zod';
import { objectId } from './common';

export const experienceCreateSchema = z.object({
  company: z.string().min(1).max(120),
  position: z.string().min(1).max(120),
  location: z.string().max(160).default(''),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().optional().nullable(),
  current: z.boolean().default(false),
  description: z.string().default(''),
  responsibilities: z.array(z.string().min(1)).default([]),
  technologies: z.array(objectId).default([]),
  displayOrder: z.number().int().default(0),
});

export const experienceUpdateSchema = experienceCreateSchema.partial();

export type ExperienceCreateInput = z.infer<typeof experienceCreateSchema>;
