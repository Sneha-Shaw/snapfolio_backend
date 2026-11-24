import { z } from 'zod';
import { PAID_PLAN_IDS, PLAN_IDS } from '../config/plans';
import { username } from './account.validator';

export const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type LoginInput = z.infer<typeof loginSchema>;

/** Luhn checksum — catches typos in the (simulated) card number. */
function passesLuhn(digits: string): boolean {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

function expiryInFuture(value: string): boolean {
  const [mm, yy] = value.split('/').map(Number) as [number, number];
  // Valid through the last day of the expiry month.
  return new Date(2000 + yy, mm, 1) > new Date();
}

export const cardSchema = z.object({
    number: z
      .string()
      .transform((v) => v.replace(/[\s-]/g, ''))
      .pipe(z.string().regex(/^\d{12,19}$/, 'Enter a valid card number').refine(passesLuhn, 'Enter a valid card number')),
    expiry: z
      .string()
      .regex(/^(0[1-9]|1[0-2])\/\d{2}$/, 'Use MM/YY')
      .refine(expiryInFuture, 'This card has expired'),
    cvc: z.string().regex(/^\d{3,4}$/, 'Enter a valid CVC'),
});

export const subscribeSchema = z
  .object({
    name: z.string().trim().min(1, 'Enter your name').max(120),
    email: z.string().email('Enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    // Chosen at signup; becomes the public address /p/<username>.
    username,
    plan: z.enum(PLAN_IDS),
    // The free trial needs no card; monthly and yearly do.
    card: cardSchema.optional(),
  })
  .refine((v) => v.plan === 'trial' || v.card, { path: ['card', 'number'], message: 'Enter your card details' });

/** Upgrading from the trial (or after it ends) to a paid plan. */
export const upgradeSchema = z.object({ plan: z.enum(PAID_PLAN_IDS), card: cardSchema });
export type UpgradeInput = z.infer<typeof upgradeSchema>;

export type SubscribeInput = z.infer<typeof subscribeSchema>;
