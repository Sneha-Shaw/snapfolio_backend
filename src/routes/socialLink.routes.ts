import { Router } from 'express';
import * as ctrl from '../controllers/socialLink.controller';
import { validate } from '../middleware/validate';
import { socialLinkCreateSchema, socialLinkUpdateSchema } from '../validators/socialLink.validator';
import { resolveOwner } from '../middleware/owner';
import { requireAuth } from '../middleware/auth';
import { writeLimiter } from '../middleware/rateLimit';

const router = Router();

router.get('/', resolveOwner, ctrl.listSocialLinks);
router.post('/', requireAuth, writeLimiter, validate(socialLinkCreateSchema), ctrl.createSocialLink);
router.put('/:id', requireAuth, writeLimiter, validate(socialLinkUpdateSchema), ctrl.updateSocialLink);
router.delete('/:id', requireAuth, ctrl.deleteSocialLink);

export default router;
