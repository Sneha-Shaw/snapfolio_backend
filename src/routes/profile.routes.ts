import { Router } from 'express';
import * as ctrl from '../controllers/profile.controller';
import { validate } from '../middleware/validate';
import { profileUpdateSchema } from '../validators/profile.validator';
import { requireAuth, requireRole } from '../middleware/auth';
import { writeLimiter } from '../middleware/rateLimit';

const router = Router();

router.get('/', ctrl.getProfile);
router.put('/', requireAuth, requireRole('admin'), writeLimiter, validate(profileUpdateSchema), ctrl.updateProfile);

export default router;
