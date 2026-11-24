/**
 * Plans: a free trial, then monthly or yearly. The API is the single source of
 * truth — the builder renders this list from GET /api/plans. Every plan has
 * full access; they differ only in billing.
 */
export const TRIAL_DAYS = 30;
/** ISO 4217 code for every price below (shown as ₹ in the app). */
export const CURRENCY = 'INR';

export const PLANS = [
  {
    id: 'trial',
    name: 'Free trial',
    price: 0,
    currency: CURRENCY,
    interval: 'trial',
    tagline: `Try everything free for ${TRIAL_DAYS} days. No card needed.`,
    features: ['Every design, layout and theme', 'Your own shareable link', 'Unlimited projects', `${TRIAL_DAYS} days, then choose monthly or yearly`],
  },
  {
    id: 'monthly',
    name: 'Monthly',
    price: 499,
    currency: CURRENCY,
    interval: 'month',
    tagline: 'Full access, billed every month. Cancel any time.',
    features: ['Everything in the trial', 'Your portfolio stays online', 'Change designs as often as you like', 'Priority support'],
  },
  {
    id: 'yearly',
    name: 'Yearly',
    // Ten months' price — two months free.
    price: 4990,
    currency: CURRENCY,
    interval: 'year',
    tagline: 'Full access for a year — two months free.',
    features: ['Everything in Monthly', 'Two months free vs monthly', 'One payment a year', 'Priority support'],
    highlighted: true,
    badge: 'Best value',
  },
] as const;

export type PlanId = (typeof PLANS)[number]['id'];
export const PLAN_IDS = PLANS.map((p) => p.id) as [PlanId, ...PlanId[]];
export type PaidPlanId = Exclude<PlanId, 'trial'>;
export const PAID_PLAN_IDS = ['monthly', 'yearly'] as const;

/** Monthly-equivalent revenue of a plan (yearly ÷ 12), for the super admin's totals. */
export function monthlyValue(plan: PlanId): number {
  const p = PLANS.find((x) => x.id === plan);
  if (!p) return 0;
  return p.interval === 'year' ? p.price / 12 : p.interval === 'month' ? p.price : 0;
}

/** End of a period that starts at `from`: the trial length, one month or one year. */
export function periodEnd(plan: PlanId, from: Date): Date {
  const end = new Date(from);
  if (plan === 'trial') end.setDate(end.getDate() + TRIAL_DAYS);
  else if (plan === 'yearly') end.setFullYear(end.getFullYear() + 1);
  else end.setMonth(end.getMonth() + 1);
  return end;
}
