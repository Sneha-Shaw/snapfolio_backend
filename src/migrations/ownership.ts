import type { Model } from 'mongoose';
import { findSiteOwnerId } from '../middleware/owner';
import { AdminUser, Education, Experience, Profile, Project, SocialLink, Technology } from '../models';

const OWNED: Model<any>[] = [Profile, Project, Technology, Experience, Education, SocialLink]; // eslint-disable-line @typescript-eslint/no-explicit-any

/**
 * Data from before accounts had their own portfolios has no `owner` — it all
 * belongs to the site owner. Idempotent, so it runs on every boot; it also
 * swaps the old global unique slug indexes for per-owner ones.
 */
export async function migrateOwnership() {
  // Accounts from before roles existed were all the single site admin.
  await AdminUser.updateMany({ role: 'admin' }, { $set: { role: 'super_admin' } });
  const owner = await findSiteOwnerId();
  if (owner) {
    for (const model of OWNED) {
      const { modifiedCount } = await model.updateMany({ owner: { $exists: false } }, { $set: { owner } });
      if (modifiedCount) console.log(`   assigned ${modifiedCount} ${model.modelName} document(s) to the site owner`);
    }
  }
  await Promise.all(OWNED.map((model) => model.syncIndexes()));
}
