import { AdminUser } from '../models/AdminUser';
import { Project } from '../models/Project';
import { CURRENCY, PLANS, monthlyValue } from '../config/plans';
import { subscriptionState } from '../utils/subscription';
import { AppError } from '../utils/AppError';

export const userService = {
  /** Every account with its plan and project count, plus platform totals for the super admin. */
  async list() {
    const [users, projectCounts] = await Promise.all([
      AdminUser.find().sort({ createdAt: -1 }),
      Project.aggregate<{ _id: unknown; count: number }>([{ $group: { _id: '$owner', count: { $sum: 1 } } }]),
    ]);
    const projectsBy = new Map(projectCounts.map((p) => [String(p._id), p.count]));

    const items = users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      isActive: u.isActive,
      subscription: u.subscription ? subscriptionState(u) : null,
      projects: projectsBy.get(u.id) ?? 0,
      createdAt: (u as unknown as { createdAt: Date }).createdAt,
    }));

    const live = items.filter((u) => u.isActive && u.subscription?.active);
    const paying = live.filter((u) => u.subscription?.plan !== 'trial');
    const byPlan = Object.fromEntries(PLANS.map((p) => [p.id, live.filter((u) => u.subscription?.plan === p.id).length]));
    // Monthly-equivalent: yearly plans count as price ÷ 12.
    const mrr = Math.round(paying.reduce((sum, u) => sum + monthlyValue(u.subscription!.plan!), 0) * 100) / 100;
    const expired = items.filter((u) => u.subscription && !u.subscription.active).length;

    return { items, summary: { total: items.length, activeSubscriptions: paying.length, trialing: byPlan.trial ?? 0, expired, byPlan, mrr, currency: CURRENCY } };
  },

  async setActive(actorId: string, id: string, isActive: boolean) {
    if (actorId === id) throw AppError.badRequest('You cannot deactivate your own account');
    const user = await AdminUser.findById(id);
    if (!user) throw AppError.notFound('User not found');
    if (user.role === 'super_admin') throw AppError.forbidden('Super admin accounts cannot be changed here');
    user.isActive = isActive;
    await user.save();
    return { id: user.id, isActive: user.isActive };
  },
};
