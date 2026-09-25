import { Router } from 'express';
import * as ctrl from '../controllers/experience.controller';
import { validate } from '../middleware/validate';
import { experienceCreateSchema, experienceUpdateSchema } from '../validators/experience.validator';
import { requireAuth, requireRole } from '../middleware/auth';
import { writeLimiter } from '../middleware/rateLimit';

const router = Router();

router.get('/', ctrl.listExperience);
router.get('/:id', ctrl.getExperience);
router.post('/', requireAuth, requireRole('admin'), writeLimiter, validate(experienceCreateSchema), ctrl.createExperience);
router.put('/:id', requireAuth, requireRole('admin'), writeLimiter, validate(experienceUpdateSchema), ctrl.updateExperience);
router.delete('/:id', requireAuth, requireRole('admin'), ctrl.deleteExperience);

export default router;
