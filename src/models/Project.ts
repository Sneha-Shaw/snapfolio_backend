import { Schema, model, Types, type InferSchemaType } from 'mongoose';

const projectImageSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    alt: { type: String, default: '' },
    width: { type: Number },
    height: { type: Number },
    displayOrder: { type: Number, default: 0 },
  },
  { _id: true }
);

const projectThumbnailSchema = new Schema(
  {
    url: { type: String, default: '' },
    publicId: { type: String, default: '' },
  },
  { _id: false }
);

const projectSchema = new Schema(
  {
    // The account whose portfolio this belongs to.
    owner: { type: Types.ObjectId, ref: 'AdminUser', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, lowercase: true, trim: true },
    shortDescription: { type: String, required: true, maxlength: 240 },
    description: { type: String, default: '' },

    thumbnail: { type: projectThumbnailSchema, default: () => ({}) },
    images: { type: [projectImageSchema], default: [] },

    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },

    year: { type: Number, required: true },
    role: { type: String, default: '' },

    liveUrl: { type: String, default: '' },
    githubUrl: { type: String, default: '' },

    challenges: { type: String, default: '' },
    solution: { type: String, default: '' },
    results: { type: String, default: '' },

    technologies: [{ type: Types.ObjectId, ref: 'Technology' }],
  },
  { timestamps: true }
);

// Slugs are unique per account, not globally.
projectSchema.index({ owner: 1, slug: 1 }, { unique: true });
projectSchema.index({ published: 1, featured: 1, displayOrder: 1 });
projectSchema.index({ title: 'text', shortDescription: 'text' });

export type ProjectAttrs = InferSchemaType<typeof projectSchema>;
export const Project = model<ProjectAttrs>('Project', projectSchema);
