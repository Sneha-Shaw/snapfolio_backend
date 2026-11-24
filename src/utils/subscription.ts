import { periodEnd, type PaidPlanId, type PlanId } from '../config/plans';
import type { AdminUserDoc } from '../models/AdminUser';

export type SubscriptionStatus = 'trialing' | 'active' | 'expired' | 'canceled';

export interface SubscriptionState {
  plan: PlanId | null;
  status: SubscriptionStatus | 'none';
  /** Trial end, the next renewal date, or (canceled) the last day of access. */
  periodEnd: string | null;
  daysLeft: number | null;
  /** May use the service (edit, publish). */
  active: boolean;
  /** Monthly ↔ Yearly switch that takes effect at `periodEnd`. */
  pendingPlan: PaidPlanId | null;
  /** Canceled but still within the paid period — it ends at `periodEnd` unless resumed. */
  cancelAtPeriodEnd: boolean;
  cardBrand?: string;
  cardLast4?: string;
}

const DAY = 24 * 60 * 60 * 1000;

/**
 * Brings a stored subscription up to date: paid plans renew automatically
 * (checkout is simulated, so renewal just moves the date on), applying any
 * scheduled plan switch at the renewal it was waiting for. Mutates `user`;
 * returns true if anything changed, so callers can save before editing it.
 */
interface RenewingSubscription {
  plan: string;
  status: string;
  renewsAt: Date;
  pendingPlan?: string | null;
}

export function settleRenewals(user: AdminUserDoc, now = new Date()): boolean {
  return settle(user.subscription as RenewingSubscription | undefined | null, now);
}

function settle(sub: RenewingSubscription | undefined | null, now: Date): boolean {
  if (!sub || sub.plan === 'trial' || sub.status !== 'active') return false;
  let changed = false;
  while (sub.renewsAt <= now) {
    if (sub.pendingPlan) {
      sub.plan = sub.pendingPlan;
      sub.pendingPlan = null;
    }
    sub.renewsAt = periodEnd(sub.plan as PlanId, sub.renewsAt);
    changed = true;
  }
  return changed;
}

/**
 * Where an account stands. Super admins (and accounts from before plans) need
 * no plan. A trial expires at its end date; a canceled plan at the end of the
 * period already paid for.
 */
export function subscriptionState(user: AdminUserDoc): SubscriptionState {
  const none: SubscriptionState = { plan: null, status: 'none', periodEnd: null, daysLeft: null, active: true, pendingPlan: null, cancelAtPeriodEnd: false };
  if (user.role === 'super_admin' || !user.subscription) return none;

  // A plain copy, so reading the state never mutates the document.
  const stored = user.subscription as unknown as { toObject?: () => Record<string, unknown> };
  const sub = (stored.toObject ? stored.toObject() : { ...stored }) as unknown as RenewingSubscription & { cardBrand?: string; cardLast4?: string };
  const now = new Date();
  settle(sub, now);
  const end = new Date(sub.renewsAt);
  const live = end > now;

  let status: SubscriptionStatus;
  if (sub.plan === 'trial') status = live ? 'trialing' : 'expired';
  else if (sub.status === 'canceled') status = live ? 'canceled' : 'expired';
  else status = 'active';

  return {
    plan: sub.plan as PlanId,
    status,
    periodEnd: end.toISOString(),
    daysLeft: Math.max(0, Math.ceil((end.getTime() - now.getTime()) / DAY)),
    active: status === 'trialing' || status === 'active' || status === 'canceled',
    pendingPlan: status === 'active' ? ((sub.pendingPlan as PaidPlanId | undefined) ?? null) : null,
    cancelAtPeriodEnd: status === 'canceled',
    cardBrand: sub.cardBrand || undefined,
    cardLast4: sub.cardLast4 || undefined,
  };
}
