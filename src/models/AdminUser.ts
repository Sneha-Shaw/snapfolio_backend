import { Schema, model, type InferSchemaType, type HydratedDocument, type Model } from 'mongoose';
import bcrypt from 'bcryptjs';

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
    role: { type: String, enum: ['admin'], default: 'admin' },
    isActive: { type: Boolean, default: true },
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
