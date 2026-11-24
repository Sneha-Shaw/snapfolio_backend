import { Router } from 'express';
import * as ctrl from '../controllers/education.controller';
import { validate } from '../middleware/validate';
import { educationCreateSchema, educationUpdateSchema } from '../validators/education.validator';
import { resolveOwner } from '../middleware/owner';
import { requireAuth } from '../middleware/auth';
import { writeLimiter } from '../middleware/rateLimit';

const router = Router();

router.get('/', resolveOwner, ctrl.listEducation);
router.get('/:id', resolveOwner, ctrl.getEducation);
router.post('/', requireAuth, writeLimiter, validate(educationCreateSchema), ctrl.createEducation);
router.put('/:id', requireAuth, writeLimiter, validate(educationUpdateSchema), ctrl.updateEducation);
router.delete('/:id', requireAuth, ctrl.deleteEducation);

export default router;
