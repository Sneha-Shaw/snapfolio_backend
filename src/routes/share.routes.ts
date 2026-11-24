import { Router } from 'express';
import { sharePage } from '../controllers/share.controller';

// Mounted at /s (outside /api): the short link people paste into LinkedIn, WhatsApp, Slack…
const router = Router();
router.get('/:username', sharePage);

export default router;
