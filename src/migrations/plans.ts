import { AdminUser } from '../models/AdminUser';

/** Starter / Pro / Studio became Monthly when plans changed to trial → monthly / yearly. Idempotent. */
export async function migratePlans() {
  const { modifiedCount } = await AdminUser.updateMany(
    { 'subscription.plan': { $in: ['starter', 'pro', 'studio'] } },
    { $set: { 'subscription.plan': 'monthly', 'subscription.status': 'active' } }
  );
  if (modifiedCount) console.log(`   moved ${modifiedCount} subscriber(s) from the old plans to Monthly`);
}
