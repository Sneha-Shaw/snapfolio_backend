import { Router } from 'express';
import { requireActivePlanForWrites } from '../middleware/subscription';
import { listPlans } from '../controllers/auth.controller';
import authRoutes from './auth.routes';
import projectRoutes from './project.routes';
import technologyRoutes from './technology.routes';
import experienceRoutes from './experience.routes';
import educationRoutes from './education.routes';
import profileRoutes from './profile.routes';
import socialLinkRoutes from './socialLink.routes';
import dashboardRoutes from './dashboard.routes';
import userRoutes from './user.routes';
import accountRoutes from './account.routes';

const router = Router();

router.use('/auth', authRoutes);
router.get('/plans', listPlans);
// Editing and publishing need an active plan (trial or paid) — see middleware/subscription.ts.
router.use(['/projects', '/technologies', '/experience', '/education', '/profile', '/social-links', '/account/sharing', '/account/profession'], requireActivePlanForWrites);

router.use('/projects', projectRoutes);
router.use('/technologies', technologyRoutes);
router.use('/experience', experienceRoutes);
router.use('/education', educationRoutes);
router.use('/profile', profileRoutes);
router.use('/social-links', socialLinkRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/users', userRoutes);
router.use('/account', accountRoutes);

router.get('/health', (_req, res) => res.json({ success: true, status: 'ok', time: new Date().toISOString() }));

export default router;
