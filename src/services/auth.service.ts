import { AdminUser } from '../models/AdminUser';
import { AppError } from '../utils/AppError';
import type { LoginInput } from '../validators/auth.validator';

export const authService = {
  async validateCredentials({ email, password }: LoginInput) {
    const user = await AdminUser.findOne({ email: email.toLowerCase() }).select('+passwordHash');
    if (!user || !user.isActive) throw AppError.unauthorized('Invalid email or password');

    const valid = await user.comparePassword(password);
    if (!valid) throw AppError.unauthorized('Invalid email or password');

    return user;
  },
};
