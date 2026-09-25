import { z } from 'zod';
import { objectId } from './common';

const imageSchema = z.object({
  url: z.string().min(1),
  publicId: z.string().min(1),
  alt: z.string().max(200).default(''),
  width: z.number().optional(),
  height: z.number().optional(),
  displayOrder: z.number().int().default(0),
});

export const projectCreateSchema = z.object({
  title: z.string().min(1).max(120),
  slug: z
    .string()
    .min(1)
    .max(140)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase, alphanumeric, and hyphen-separated')
    .optional(),
  shortDescription: z.string().min(1).max(240),
  description: z.string().default(''),

  thumbnail: z
    .object({ url: z.string().default(''), publicId: z.string().default('') })
    .default({ url: '', publicId: '' }),
  images: z.array(imageSchema).default([]),

  featured: z.boolean().default(false),
  published: z.boolean().default(false),
  displayOrder: z.number().int().default(0),

  year: z.number().int().min(1990).max(2100),
  role: z.string().max(120).default(''),

  liveUrl: z.string().url().or(z.literal('')).default(''),
  githubUrl: z.string().url().or(z.literal('')).default(''),

  challenges: z.string().default(''),
  solution: z.string().default(''),
  results: z.string().default(''),

  technologies: z.array(objectId).default([]),
});

export const projectUpdateSchema = projectCreateSchema.partial();

export const reorderSchema = z.object({
  items: z.array(z.object({ id: objectId, displayOrder: z.number().int() })).min(1),
});

export type ProjectCreateInput = z.infer<typeof projectCreateSchema>;
export type ProjectUpdateInput = z.infer<typeof projectUpdateSchema>;
