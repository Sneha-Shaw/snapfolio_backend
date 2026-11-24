import { AdminUser } from '../models/AdminUser';
import { generateUsername } from '../utils/username';

/** Gives every account without one a username (and so a shareable address). Idempotent. */
export async function migrateUsernames() {
  const users = await AdminUser.find({ $or: [{ username: { $exists: false } }, { username: null }, { username: '' }] });
  for (const user of users) {
    user.username = await generateUsername(user.name, user.email);
    await user.save();
  }
  if (users.length) console.log(`   gave ${users.length} account(s) a username`);
}
