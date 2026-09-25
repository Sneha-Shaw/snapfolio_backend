import { z } from 'zod';
import { SOCIAL_PLATFORMS } from '../models/SocialLink';

export const socialLinkCreateSchema = z.object({
  platform: z.enum(SOCIAL_PLATFORMS),
  label: z.string().max(80).default(''),
  url: z.string().min(1),
  icon: z.string().max(60).default(''),
  displayOrder: z.number().int().default(0),
  enabled: z.boolean().default(true),
});

export const socialLinkUpdateSchema = socialLinkCreateSchema.partial();

export type SocialLinkCreateInput = z.infer<typeof socialLinkCreateSchema>;
