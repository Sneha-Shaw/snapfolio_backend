import 'express';
import type { Role } from '../models/AdminUser';
import type { SubscriptionState } from '../utils/subscription';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  /** Subscription plan id; absent for the site owner's account. */
  plan?: string;
  /** Trial / paid status and whether the account may use the service. */
  subscription: SubscriptionState;
  /** Public address: /p/<username>. */
  username?: string;
  /** Whether anyone with the link can view the portfolio. */
  portfolioPublic: boolean;
  /** From onboarding; empty until chosen. */
  profession: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
      /** Whose portfolio this request reads or writes (see middleware/owner.ts). */
      ownerId?: string;
    }
  }
}
