import { Router } from 'express';
import * as ctrl from '../controllers/technology.controller';
import { validate } from '../middleware/validate';
import { technologyCreateSchema, technologyUpdateSchema } from '../validators/technology.validator';
import { requireAuth, requireRole } from '../middleware/auth';
import { writeLimiter } from '../middleware/rateLimit';

const router = Router();

router.get('/', ctrl.listTechnologies);
router.get('/:id', ctrl.getTechnology);
router.post('/', requireAuth, requireRole('admin'), writeLimiter, validate(technologyCreateSchema), ctrl.createTechnology);
router.put('/:id', requireAuth, requireRole('admin'), writeLimiter, validate(technologyUpdateSchema), ctrl.updateTechnology);
router.delete('/:id', requireAuth, requireRole('admin'), ctrl.deleteTechnology);

export default router;
