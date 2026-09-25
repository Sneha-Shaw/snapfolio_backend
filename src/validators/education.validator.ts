import { z } from 'zod';

export const educationCreateSchema = z.object({
  institution: z.string().min(1).max(160),
  degree: z.string().min(1).max(160),
  field: z.string().max(160).default(''),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().optional().nullable(),
  description: z.string().default(''),
  displayOrder: z.number().int().default(0),
});

export const educationUpdateSchema = educationCreateSchema.partial();

export type EducationCreateInput = z.infer<typeof educationCreateSchema>;
