import { Router } from 'express';
import * as ctrl from '../controllers/socialLink.controller';
import { validate } from '../middleware/validate';
import { socialLinkCreateSchema, socialLinkUpdateSchema } from '../validators/socialLink.validator';
import { requireAuth, requireRole } from '../middleware/auth';
import { writeLimiter } from '../middleware/rateLimit';

const router = Router();

router.get('/', ctrl.listSocialLinks);
router.post('/', requireAuth, requireRole('admin'), writeLimiter, validate(socialLinkCreateSchema), ctrl.createSocialLink);
router.put('/:id', requireAuth, requireRole('admin'), writeLimiter, validate(socialLinkUpdateSchema), ctrl.updateSocialLink);
router.delete('/:id', requireAuth, requireRole('admin'), ctrl.deleteSocialLink);

export default router;
