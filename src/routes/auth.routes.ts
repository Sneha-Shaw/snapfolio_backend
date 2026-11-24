import { Router } from 'express';
import * as ctrl from '../controllers/auth.controller';
import { validate } from '../middleware/validate';
import { loginSchema, subscribeSchema } from '../validators/auth.validator';
import { requireAuth } from '../middleware/auth';
import { loginLimiter, signupLimiter } from '../middleware/rateLimit';

const router = Router();

router.post('/login', loginLimiter, validate(loginSchema), ctrl.login);
router.post('/subscribe', signupLimiter, validate(subscribeSchema), ctrl.subscribe);
router.post('/logout', ctrl.logout);
router.get('/me', requireAuth, ctrl.me);

export default router;
