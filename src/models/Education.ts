import { Schema, model, type InferSchemaType } from 'mongoose';

const educationSchema = new Schema(
  {
    institution: { type: String, required: true, trim: true, maxlength: 160 },
    degree: { type: String, required: true, trim: true, maxlength: 160 },
    field: { type: String, default: '' },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    description: { type: String, default: '' },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

educationSchema.index({ displayOrder: 1 });

export type EducationAttrs = InferSchemaType<typeof educationSchema>;
export const Education = model('Education', educationSchema);
