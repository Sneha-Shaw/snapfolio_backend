import { Router } from 'express';
import * as ctrl from '../controllers/user.controller';
import { validate } from '../middleware/validate';
import { requireAuth, requireRole } from '../middleware/auth';
import { writeLimiter } from '../middleware/rateLimit';
import { userUpdateSchema } from '../validators/user.validator';

// Platform management — super admin only.
const router = Router();

router.use(requireAuth, requireRole('super_admin'));
router.get('/', ctrl.listUsers);
router.patch('/:id', writeLimiter, validate(userUpdateSchema), ctrl.updateUser);

export default router;
