import { Router } from 'express';
import * as ctrl from '../controllers/project.controller';
import { validate } from '../middleware/validate';
import { projectCreateSchema, projectUpdateSchema, reorderSchema } from '../validators/project.validator';
import { resolveOwner } from '../middleware/owner';
import { requireAuth } from '../middleware/auth';
import { writeLimiter } from '../middleware/rateLimit';
import { imageUpload } from '../middleware/upload';

const router = Router();

// --- Admin (specific paths declared before "/:slug"-style public routes to avoid shadowing) ---
router.get('/admin', requireAuth, ctrl.listAdminProjects);
// Must precede DELETE /admin/:id, which would otherwise capture "image" as an id.
router.delete('/admin/image', requireAuth, ctrl.deleteProjectImage);
router.get('/admin/:id', requireAuth, ctrl.getAdminProject);
router.post('/admin', requireAuth, writeLimiter, validate(projectCreateSchema), ctrl.createProject);
router.put('/admin/:id', requireAuth, writeLimiter, validate(projectUpdateSchema), ctrl.updateProject);
router.delete('/admin/:id', requireAuth, ctrl.deleteProject);
router.post('/admin/reorder', requireAuth, writeLimiter, validate(reorderSchema), ctrl.reorderProjects);
router.post(
  '/admin/upload-image',
  requireAuth,
  writeLimiter,
  imageUpload.single('image'),
  ctrl.uploadProjectImage
);

// --- Public ---
router.get('/', resolveOwner, ctrl.listPublicProjects);
router.get('/:slug', resolveOwner, ctrl.getPublicProject);

export default router;
