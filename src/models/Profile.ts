import { Schema, model, Types, type InferSchemaType } from 'mongoose';

/**
 * One Profile per account — enforced by the unique `owner` index and the
 * service layer's findOneAndUpdate(..., { upsert: true }).
 */
const profileSchema = new Schema(
  {
    // The account whose portfolio this belongs to.
    owner: { type: Types.ObjectId, ref: 'AdminUser', required: true },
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

    // Optional richer content for the Services / Testimonials sections.
    services: {
      type: [{ _id: false, title: { type: String, required: true }, description: { type: String, default: '' } }],
      default: [],
    },
    testimonials: {
      type: [
        {
          _id: false,
          name: { type: String, required: true },
          role: { type: String, default: '' },
          company: { type: String, default: '' },
          quote: { type: String, required: true },
          avatarUrl: { type: String, default: '' },
        },
      ],
      default: [],
    },

    // Site-wide theme — the client derives every other color token (elevated
    // surfaces, soft accent tints, text contrast, etc.) from these at runtime.
    theme: {
      preset: { type: String, default: 'emerald' },
      accent: { type: String, default: '#34d399' },
      accentStrong: { type: String, default: '#10b981' },
      background: { type: String, default: '#08080a' },
      font: { type: String, enum: ['sans', 'grotesk', 'serif', 'mono'], default: 'sans' },
      radius: { type: String, enum: ['sharp', 'rounded', 'soft'], default: 'rounded' },
      // Footer design id (see client/src/components/site/footers.tsx). Empty
      // means "use the active preset's footer, else classic".
      footer: { type: String, default: '' },
    },

    // Last layout preset applied from the admin ('custom' once edited). Only a
    // label — `layout` below is what actually drives the home page.
    template: { type: String, default: 'aurora' },

    // Ordered home-page sections, each rendered with a chosen design variant.
    // Empty means "use the preset named by `template`".
    layout: {
      type: [
        {
          _id: false,
          section: {
            type: String,
            enum: [
              'hero', 'about', 'projects', 'experience', 'education', 'skills',
              'services', 'stats', 'testimonials', 'gallery', 'contact', 'divider',
            ],
            required: true,
          },
          variant: { type: String, required: true },
          enabled: { type: Boolean, default: true },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

profileSchema.index({ owner: 1 }, { unique: true });

export type ProfileAttrs = InferSchemaType<typeof profileSchema>;
export const Profile = model('Profile', profileSchema);
