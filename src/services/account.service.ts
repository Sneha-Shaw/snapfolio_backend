import { AdminUser } from '../models/AdminUser';
import { AppError } from '../utils/AppError';
import { isReservedUsername } from '../utils/username';
import { periodEnd, type PaidPlanId } from '../config/plans';
import { settleRenewals, subscriptionState } from '../utils/subscription';
import { cardBrand } from '../utils/card';
import type { UpgradeInput } from '../validators/auth.validator';
import type { SharingUpdateInput } from '../validators/account.validator';

export const accountService = {
  /** Free to take: not reserved and not used by another account (`userId` may keep its own). */
  async usernameAvailable(userId: string | undefined, username: string) {
    if (isReservedUsername(username)) return false;
    const holder = await AdminUser.findOne({ username }).select('_id');
    return !holder || holder.id === userId;
  },

  /**
   * Simulated checkout for a paid plan — from the trial, after it ends, or to
   * switch between monthly and yearly. Starts a fresh period today.
   */
  async upgrade(userId: string, { plan, card }: UpgradeInput) {
    const user = await AdminUser.findById(userId);
    if (!user) throw AppError.notFound('Account not found');
    if (user.role === 'super_admin') throw AppError.badRequest('The super admin account doesn’t need a plan');
    // Paying again would restart the period and waste what's left — those are a plan change or a resume.
    const state = subscriptionState(user);
    if (state.status === 'active') throw AppError.conflict('You already have a plan — change it from Billing instead');
    if (state.status === 'canceled') throw AppError.conflict('Your plan is still running — resume it instead of paying again');
    const now = new Date();
    user.subscription = {
      plan,
      status: 'active',
      cardBrand: cardBrand(card.number),
      cardLast4: card.number.slice(-4),
      startedAt: now,
      renewsAt: periodEnd(plan, now),
    };
    await user.save();
    return user;
  },

  /** A paid account, with renewals that already happened written back first. */
  async paidAccount(userId: string) {
    const user = await AdminUser.findById(userId);
    if (!user) throw AppError.notFound('Account not found');
    if (settleRenewals(user)) await user.save();
    return user;
  },

  /**
   * Monthly ↔ Yearly. Takes effect at the next renewal with the card on file —
   * nothing is charged today and no paid time is lost. Choosing the current
   * plan again clears a scheduled switch.
   */
  async changePlan(userId: string, plan: PaidPlanId) {
    const user = await this.paidAccount(userId);
    const state = subscriptionState(user);
    if (state.status !== 'active') {
      throw AppError.badRequest(state.status === 'canceled' ? 'Resume your plan before changing it' : 'Choose a plan from Billing first');
    }
    user.subscription!.pendingPlan = plan === user.subscription!.plan ? null : plan;
    await user.save();
    return user;
  },

  /** Stop renewing. Access continues until the end of the period already paid for. */
  async cancel(userId: string) {
    const user = await this.paidAccount(userId);
    if (subscriptionState(user).status !== 'active') throw AppError.badRequest('There’s no running plan to cancel');
    user.subscription!.status = 'canceled';
    user.subscription!.canceledAt = new Date();
    user.subscription!.pendingPlan = null;
    await user.save();
    return user;
  },

  /** Undo a cancellation before the paid period ends. */
  async resume(userId: string) {
    const user = await this.paidAccount(userId);
    if (subscriptionState(user).status !== 'canceled') throw AppError.badRequest('Only a canceled plan that hasn’t ended yet can be resumed');
    user.subscription!.status = 'active';
    user.subscription!.canceledAt = undefined;
    await user.save();
    return user;
  },

  async setProfession(userId: string, profession: string) {
    const user = await AdminUser.findById(userId);
    if (!user) throw AppError.notFound('Account not found');
    user.profession = profession;
    await user.save();
    return user;
  },

  async updateSharing(userId: string, input: SharingUpdateInput) {
    const user = await AdminUser.findById(userId);
    if (!user) throw AppError.notFound('Account not found');
    if (input.username !== undefined && input.username !== user.username) {
      if (!(await this.usernameAvailable(userId, input.username))) throw AppError.conflict('That username is taken — try another');
      user.username = input.username;
    }
    if (input.portfolioPublic !== undefined) user.portfolioPublic = input.portfolioPublic;
    await user.save();
    return user;
  },
};
