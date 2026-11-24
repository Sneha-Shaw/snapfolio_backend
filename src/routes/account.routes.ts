import { Router } from 'express';
import * as ctrl from '../controllers/account.controller';
import { validate } from '../middleware/validate';
import { requireAuth } from '../middleware/auth';
import { usernameCheckLimiter, writeLimiter } from '../middleware/rateLimit';
import { changePlanSchema, professionSchema, sharingUpdateSchema, upgradeSchema, usernameParamSchema } from '../validators/account.validator';

const router = Router();

// Public: the signup form checks a username before the account exists.
router.get('/username/:username', usernameCheckLimiter, validate(usernameParamSchema, 'params'), ctrl.checkUsername);

// The signed-in account's own settings — sharing for now.
// Works with an expired trial — it's how the account gets going again.
router.post('/subscription', requireAuth, writeLimiter, validate(upgradeSchema), ctrl.upgrade);
router.patch('/subscription', requireAuth, writeLimiter, validate(changePlanSchema), ctrl.changePlan);
router.post('/subscription/cancel', requireAuth, writeLimiter, ctrl.cancelSubscription);
router.post('/subscription/resume', requireAuth, writeLimiter, ctrl.resumeSubscription);
router.patch('/profession', requireAuth, writeLimiter, validate(professionSchema), ctrl.setProfession);
router.patch('/sharing', requireAuth, writeLimiter, validate(sharingUpdateSchema), ctrl.updateSharing);

export default router;
