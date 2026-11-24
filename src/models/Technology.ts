import { Schema, model, Types, type InferSchemaType } from 'mongoose';

export const TECH_CATEGORIES = [
  'frontend',
  'backend',
  'database',
  'ai-data',
  'devops',
  'language',
  'tooling',
] as const;

const technologySchema = new Schema(
  {
    // The account whose portfolio this belongs to.
    owner: { type: Types.ObjectId, ref: 'AdminUser', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    // Stable key resolved against the frontend's icon registry (see TechIcon).
    slug: { type: String, required: true, lowercase: true, trim: true },
    // Icon registry key — usually equal to slug, but kept separate so a name
    // can change without breaking the icon resolution, and vice versa.
    icon: { type: String, required: true, trim: true, lowercase: true },
    category: { type: String, enum: TECH_CATEGORIES, required: true, default: 'tooling' },
    documentationUrl: { type: String, default: '' },
    enabled: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Slugs are unique per account, not globally.
technologySchema.index({ owner: 1, slug: 1 }, { unique: true });
technologySchema.index({ category: 1, displayOrder: 1 });

export type TechnologyAttrs = InferSchemaType<typeof technologySchema>;
export const Technology = model('Technology', technologySchema);
