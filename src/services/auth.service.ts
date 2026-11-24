import { AdminUser } from '../models/AdminUser';
import { Profile } from '../models/Profile';
import { AppError } from '../utils/AppError';
import { accountService } from './account.service';
import { periodEnd } from '../config/plans';
import { cardBrand } from '../utils/card';
import type { LoginInput, SubscribeInput } from '../validators/auth.validator';


export const authService = {
  async validateCredentials({ email, password }: LoginInput) {
    const user = await AdminUser.findOne({ email: email.toLowerCase() }).select('+passwordHash');
    if (!user || !user.isActive) throw AppError.unauthorized('Invalid email or password');

    const valid = await user.comparePassword(password);
    if (!valid) throw AppError.unauthorized('Invalid email or password');

    return user;
  },

  /**
   * Simulated checkout: no payment provider is called and no charge is made.
   * Creates the account with its plan plus an empty portfolio. Swap a real
   * provider (e.g. Stripe) in here, keeping the same request/response shape.
   */
  async subscribe({ name, email, password, username, plan, card }: SubscribeInput) {
    const normalizedEmail = email.toLowerCase();
    if (await AdminUser.exists({ email: normalizedEmail })) {
      throw AppError.conflict('An account with this email already exists — log in instead');
    }
    // Checked again here: the signup form's live check can race another signup.
    if (!(await accountService.usernameAvailable(undefined, username))) {
      throw AppError.conflict('That username is taken — try another', [{ path: 'username', message: 'That username is taken — try another' }]);
    }

    const now = new Date();

    const user = await AdminUser.create({
      name,
      email: normalizedEmail,
      passwordHash: await AdminUser.hashPassword(password),
      role: 'user',
      username,
      subscription: {
        plan,
        // Trial: no card, ends after TRIAL_DAYS. Paid: renews each month/year.
        status: plan === 'trial' ? 'trialing' : 'active',
        cardBrand: card ? cardBrand(card.number) : '',
        cardLast4: card ? card.number.slice(-4) : '',
        startedAt: now,
        renewsAt: periodEnd(plan, now),
      },
    });
    await Profile.create({ owner: user._id, name, email: normalizedEmail });
    return user;
  },
};
