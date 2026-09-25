import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import apiRouter from './routes';
import { notFoundHandler, errorHandler } from './middleware/errorHandler';
import { clientOrigins, env } from './config/env';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(
    helmet({
      // Disable CSP here — the API serves JSON + local dev images, not HTML;
      // the frontend (a separate app) owns its own CSP.
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin(origin, callback) {
        // Allow same-origin/non-browser requests (no Origin header) and any configured client origin.
        if (!origin || clientOrigins.includes(origin)) return callback(null, true);
        callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(cookieParser());

  // Local-storage-driver images (dev fallback only — production should use Cloudinary).
  if (env.STORAGE_DRIVER === 'local') {
    app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));
  }

  app.use('/api', apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
