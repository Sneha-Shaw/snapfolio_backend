import { Schema, model, type InferSchemaType } from 'mongoose';

/**
 * Singleton document. There is exactly one Profile in the collection —
 * enforced at the service layer with findOneAndUpdate(..., { upsert: true }).
 */
const profileSchema = new Schema(
  {
    name: { type: String, default: '' },
    headline: { type: String, default: '' },
    bio: { type: String, default: '' },
    location: { type: String, default: '' },
    email: { type: String, default: '' },
    profileImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    resumeUrl: { type: String, default: '' },
    availability: { type: String, default: '' },

    // Editorial copy blocks rendered verbatim by the hero + about sections.
    heroEyebrow: { type: String, default: '' },
    heroStatement: { type: String, default: '' },
    heroCurrently: { type: String, default: '' },
    heroTimezone: { type: String, default: '' },
    aboutText: { type: String, default: '' },
    focusAreas: { type: [String], default: [] },

    // Site-wide theme — the client derives every other color token (elevated
    // surfaces, soft accent tints, etc.) from these three at runtime.
    theme: {
      accent: { type: String, default: '#34d399' },
      accentStrong: { type: String, default: '#10b981' },
      background: { type: String, default: '#08080a' },
    },
  },
  { timestamps: true }
);

export type ProfileAttrs = InferSchemaType<typeof profileSchema>;
export const Profile = model('Profile', profileSchema);
