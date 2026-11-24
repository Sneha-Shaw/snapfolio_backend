import { Schema, model, Types, type InferSchemaType } from 'mongoose';

const experienceSchema = new Schema(
  {
    // The account whose portfolio this belongs to.
    owner: { type: Types.ObjectId, ref: 'AdminUser', required: true, index: true },
    company: { type: String, required: true, trim: true, maxlength: 120 },
    position: { type: String, required: true, trim: true, maxlength: 120 },
    location: { type: String, default: '' },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    current: { type: Boolean, default: false },
    description: { type: String, default: '' },
    responsibilities: { type: [String], default: [] },
    technologies: [{ type: Types.ObjectId, ref: 'Technology' }],
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

experienceSchema.index({ displayOrder: 1 });

export type ExperienceAttrs = InferSchemaType<typeof experienceSchema>;
export const Experience = model('Experience', experienceSchema);
