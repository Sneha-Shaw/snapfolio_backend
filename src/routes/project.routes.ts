import { Router } from 'express';
import * as ctrl from '../controllers/project.controller';
import { validate } from '../middleware/validate';
import { projectCreateSchema, projectUpdateSchema, reorderSchema } from '../validators/project.validator';
import { requireAuth, requireRole } from '../middleware/auth';
import { writeLimiter } from '../middleware/rateLimit';
import { imageUpload } from '../middleware/upload';

const router = Router();

// --- Admin (specific paths declared before "/:slug"-style public routes to avoid shadowing) ---
router.get('/admin', requireAuth, requireRole('admin'), ctrl.listAdminProjects);
router.get('/admin/:id', requireAuth, requireRole('admin'), ctrl.getAdminProject);
router.post('/admin', requireAuth, requireRole('admin'), writeLimiter, validate(projectCreateSchema), ctrl.createProject);
router.put('/admin/:id', requireAuth, requireRole('admin'), writeLimiter, validate(projectUpdateSchema), ctrl.updateProject);
router.delete('/admin/:id', requireAuth, requireRole('admin'), ctrl.deleteProject);
router.post('/admin/reorder', requireAuth, requireRole('admin'), writeLimiter, validate(reorderSchema), ctrl.reorderProjects);
router.post(
  '/admin/upload-image',
  requireAuth,
  requireRole('admin'),
  writeLimiter,
  imageUpload.single('image'),
  ctrl.uploadProjectImage
);
router.delete('/admin/image', requireAuth, requireRole('admin'), ctrl.deleteProjectImage);

// --- Public ---
router.get('/', ctrl.listPublicProjects);
router.get('/:slug', ctrl.getPublicProject);

export default router;
