import { Router } from 'express';
import authRoutes from './auth.routes';
import projectRoutes from './project.routes';
import technologyRoutes from './technology.routes';
import experienceRoutes from './experience.routes';
import educationRoutes from './education.routes';
import profileRoutes from './profile.routes';
import socialLinkRoutes from './socialLink.routes';
import dashboardRoutes from './dashboard.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/projects', projectRoutes);
router.use('/technologies', technologyRoutes);
router.use('/experience', experienceRoutes);
router.use('/education', educationRoutes);
router.use('/profile', profileRoutes);
router.use('/social-links', socialLinkRoutes);
router.use('/dashboard', dashboardRoutes);

router.get('/health', (_req, res) => res.json({ success: true, status: 'ok', time: new Date().toISOString() }));

export default router;
