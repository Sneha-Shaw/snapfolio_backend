import { Router } from 'express';
import * as ctrl from '../controllers/education.controller';
import { validate } from '../middleware/validate';
import { educationCreateSchema, educationUpdateSchema } from '../validators/education.validator';
import { requireAuth, requireRole } from '../middleware/auth';
import { writeLimiter } from '../middleware/rateLimit';

const router = Router();

router.get('/', ctrl.listEducation);
router.get('/:id', ctrl.getEducation);
router.post('/', requireAuth, requireRole('admin'), writeLimiter, validate(educationCreateSchema), ctrl.createEducation);
router.put('/:id', requireAuth, requireRole('admin'), writeLimiter, validate(educationUpdateSchema), ctrl.updateEducation);
router.delete('/:id', requireAuth, requireRole('admin'), ctrl.deleteEducation);

export default router;
