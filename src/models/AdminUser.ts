import { Schema, model, type InferSchemaType, type HydratedDocument, type Model } from 'mongoose';
import bcrypt from 'bcryptjs';
import { PLAN_IDS } from '../config/plans';

/** super_admin runs the platform (and owns the portfolio-site portfolio); user is a subscriber. */
export const ROLES = ['super_admin', 'user'] as const;
export type Role = (typeof ROLES)[number];

const adminUserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email address'],
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, default: 'user' },
    isActive: { type: Boolean, default: true },
    // Public address of the portfolio: /p/<username>. Every account gets one (see migrations/usernames.ts).
    username: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    // Off until the owner chooses to share — the link shows nothing to others while false.
    portfolioPublic: { type: Boolean, default: false },
    // Chosen during onboarding; the builder leads with designs made for it.
    profession: { type: String, default: '', trim: true, maxlength: 80 },
    // Set when the account signed up through a plan; the site owner has none.
    subscription: {
      type: new Schema(
        {
          plan: { type: String, enum: PLAN_IDS, required: true },
          // trialing: free trial (renewsAt = trial end). active/canceled: paid (renewsAt = next renewal).
          status: { type: String, enum: ['trialing', 'active', 'canceled'], default: 'active' },
          // Checkout is simulated — only display details are kept, never the card number.
          cardBrand: { type: String, default: '' },
          cardLast4: { type: String, default: '' },
          startedAt: { type: Date, required: true },
          renewsAt: { type: Date, required: true },
          // A Monthly ↔ Yearly switch waiting for the next renewal (no charge until then).
          pendingPlan: { type: String, enum: ['monthly', 'yearly'], required: false },
          // When the owner canceled; access continues until renewsAt.
          canceledAt: { type: Date, required: false },
        },
        { _id: false }
      ),
      required: false,
    },
  },
  { timestamps: true }
);

export type AdminUserAttrs = InferSchemaType<typeof adminUserSchema>;

interface AdminUserMethods {
  comparePassword(candidate: string): Promise<boolean>;
}

interface AdminUserModel extends Model<AdminUserAttrs, Record<string, never>, AdminUserMethods> {
  hashPassword(plain: string): Promise<string>;
}

adminUserSchema.methods.comparePassword = function (this: AdminUserDoc, candidate: string): Promise<boolean> {
  return bcrypt.compare(candidate, this.passwordHash);
};

adminUserSchema.statics.hashPassword = function (plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
};

export type AdminUserDoc = HydratedDocument<AdminUserAttrs, AdminUserMethods>;

export const AdminUser = model<AdminUserAttrs, AdminUserModel>('AdminUser', adminUserSchema);
