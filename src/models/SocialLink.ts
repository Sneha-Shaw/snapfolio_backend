import { Schema, model, type InferSchemaType } from 'mongoose';

export const SOCIAL_PLATFORMS = ['github', 'linkedin', 'email', 'twitter', 'portfolio', 'other'] as const;

const socialLinkSchema = new Schema(
  {
    platform: { type: String, enum: SOCIAL_PLATFORMS, required: true },
    label: { type: String, default: '' },
    url: { type: String, required: true },
    icon: { type: String, default: '' },
    displayOrder: { type: Number, default: 0 },
    enabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);

socialLinkSchema.index({ displayOrder: 1 });

export type SocialLinkAttrs = InferSchemaType<typeof socialLinkSchema>;
export const SocialLink = model('SocialLink', socialLinkSchema);
