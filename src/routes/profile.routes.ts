import { Router } from 'express';
import * as ctrl from '../controllers/profile.controller';
import { validate } from '../middleware/validate';
import { profileUpdateSchema } from '../validators/profile.validator';
import { resolveOwner } from '../middleware/owner';
import { requireAuth } from '../middleware/auth';
import { writeLimiter } from '../middleware/rateLimit';

const router = Router();

router.get('/', resolveOwner, ctrl.getProfile);
router.put('/', requireAuth, writeLimiter, validate(profileUpdateSchema), ctrl.updateProfile);

export default router;
