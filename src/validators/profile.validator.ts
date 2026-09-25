import { z } from 'zod';

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Must be a hex color like #34d399');

export const SITE_FONTS = ['sans', 'grotesk', 'serif', 'mono'] as const;
export const SITE_RADII = ['sharp', 'rounded', 'soft'] as const;
export const SITE_TEMPLATES = ['aurora', 'minimal', 'bento', 'terminal'] as const;

export const themeSchema = z.object({
  preset: z.string().max(40).optional(),
  accent: hexColor,
  accentStrong: hexColor,
  background: hexColor,
  font: z.enum(SITE_FONTS).optional(),
  radius: z.enum(SITE_RADII).optional(),
});

export const profileUpdateSchema = z.object({
  name: z.string().max(120).optional(),
  headline: z.string().max(200).optional(),
  bio: z.string().optional(),
  location: z.string().max(160).optional(),
  email: z.string().email().optional().or(z.literal('')),
  profileImage: z.object({ url: z.string().default(''), publicId: z.string().default('') }).optional(),
  resumeUrl: z.string().optional(),
  availability: z.string().max(160).optional(),
  heroEyebrow: z.string().max(160).optional(),
  heroStatement: z.string().optional(),
  heroCurrently: z.string().max(200).optional(),
  heroTimezone: z.string().max(80).optional(),
  aboutText: z.string().optional(),
  focusAreas: z.array(z.string().min(1)).optional(),
  theme: themeSchema.optional(),
  template: z.enum(SITE_TEMPLATES).optional(),
});

export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
