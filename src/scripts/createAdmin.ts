/**
 * Bootstraps (or updates) the single admin account from ADMIN_* env vars.
 * Safe to re-run — it upserts by email rather than failing on duplicates.
 *
 * Usage: npm run create:admin
 */
import { connectDB, disconnectDB } from '../config/db';
import { env } from '../config/env';
import { AdminUser } from '../models/AdminUser';

async function main() {
  await connectDB();

  const passwordHash = await AdminUser.hashPassword(env.ADMIN_PASSWORD);
  const email = env.ADMIN_EMAIL.toLowerCase();

  const existing = await AdminUser.findOne({ email });
  if (existing) {
    existing.passwordHash = passwordHash;
    existing.name = env.ADMIN_NAME;
    existing.isActive = true;
    existing.role = 'super_admin';
    await existing.save();
    console.log(`✅ Updated existing admin account: ${email}`);
  } else {
    await AdminUser.create({ name: env.ADMIN_NAME, email, passwordHash, role: 'super_admin', isActive: true });
    console.log(`✅ Created admin account: ${email}`);
  }

  console.log('   Log in at /admin/login with the ADMIN_EMAIL / ADMIN_PASSWORD from your .env');
  await disconnectDB();
  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Failed to create admin account:', err);
  process.exit(1);
});
