import 'dotenv/config';
import { z } from 'zod';

/**
 * All runtime configuration is validated once, at boot, so a missing or
 * malformed environment variable fails loudly instead of surfacing as a
 * confusing bug three layers deep in a controller.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),

  CLIENT_URL: z.string().default('http://localhost:5173'),
  SITE_URL: z.string().default('http://localhost:5173'),
  // This server's own public origin — needed to build absolute URLs for the
  // "local" storage driver's /uploads files, since a relative path is only
  // valid resolved against *this* origin, not whichever origin the client
  // (a different port in dev, a different domain in prod) renders it from.
  API_URL: z.string().default('http://localhost:5000'),
  // Public origin of portfolio-builder — share pages (/s/:username) forward people to <APP_URL>/p/:username.
  APP_URL: z.string().default('http://localhost:5174'),

  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),

  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  COOKIE_NAME: z.string().default('pf_token'),
  COOKIE_SAMESITE: z.enum(['lax', 'strict', 'none']).default('lax'),
  COOKIE_DOMAIN: z.string().optional().default(''),

  STORAGE_DRIVER: z.enum(['cloudinary', 'local']).default('local'),
  CLOUDINARY_CLOUD_NAME: z.string().optional().default(''),
  CLOUDINARY_API_KEY: z.string().optional().default(''),
  CLOUDINARY_API_SECRET: z.string().optional().default(''),
  CLOUDINARY_FOLDER: z.string().default('portfolio'),

  MAX_UPLOAD_SIZE_MB: z.coerce.number().int().positive().default(5),

  // Account whose portfolio unauthenticated reads (portfolio-site) return.
  // Empty means the oldest account.
  SITE_OWNER_EMAIL: z.string().optional().default(''),

  ADMIN_NAME: z.string().default('Site Owner'),
  ADMIN_EMAIL: z.string().email().default('admin@example.com'),
  ADMIN_PASSWORD: z.string().min(6).default('change-this-password'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment configuration:');
  for (const issue of parsed.error.issues) {
    console.error(`   - ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === 'production';
/**
 * Deployed frontends that may always call the API, whatever CLIENT_URL says —
 * both schemes, since the browser sends whichever the page was loaded over.
 */
const BUILT_IN_ORIGINS = ['https://snapfolio.arenzalabs.in', 'http://snapfolio.arenzalabs.in'];

/** Allowed browser origins: CLIENT_URL (comma-separated) plus the built-in ones. Trailing slashes are ignored. */
export const clientOrigins = Array.from(
  new Set([...env.CLIENT_URL.split(','), ...BUILT_IN_ORIGINS].map((s) => s.trim().replace(/\/+$/, '')).filter(Boolean))
);
