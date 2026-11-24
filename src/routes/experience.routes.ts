import { Router } from 'express';
import * as ctrl from '../controllers/experience.controller';
import { validate } from '../middleware/validate';
import { experienceCreateSchema, experienceUpdateSchema } from '../validators/experience.validator';
import { resolveOwner } from '../middleware/owner';
import { requireAuth } from '../middleware/auth';
import { writeLimiter } from '../middleware/rateLimit';

const router = Router();

router.get('/', resolveOwner, ctrl.listExperience);
router.get('/:id', resolveOwner, ctrl.getExperience);
router.post('/', requireAuth, writeLimiter, validate(experienceCreateSchema), ctrl.createExperience);
router.put('/:id', requireAuth, writeLimiter, validate(experienceUpdateSchema), ctrl.updateExperience);
router.delete('/:id', requireAuth, ctrl.deleteExperience);

export default router;
