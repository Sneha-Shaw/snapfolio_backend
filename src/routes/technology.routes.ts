import { Router } from 'express';
import * as ctrl from '../controllers/technology.controller';
import { validate } from '../middleware/validate';
import { technologyCreateSchema, technologyUpdateSchema } from '../validators/technology.validator';
import { resolveOwner } from '../middleware/owner';
import { requireAuth } from '../middleware/auth';
import { writeLimiter } from '../middleware/rateLimit';

const router = Router();

router.get('/', resolveOwner, ctrl.listTechnologies);
router.get('/:id', resolveOwner, ctrl.getTechnology);
router.post('/', requireAuth, writeLimiter, validate(technologyCreateSchema), ctrl.createTechnology);
router.put('/:id', requireAuth, writeLimiter, validate(technologyUpdateSchema), ctrl.updateTechnology);
router.delete('/:id', requireAuth, ctrl.deleteTechnology);

export default router;
