import { Profile } from '../models/Profile';
import type { ProfileUpdateInput } from '../validators/profile.validator';

export const profileService = {
  /** Singleton getter — creates an empty profile document on first read. */
  async get() {
    let profile = await Profile.findOne();
    if (!profile) profile = await Profile.create({});
    return profile;
  },

  async update(input: ProfileUpdateInput) {
    const profile = await Profile.findOneAndUpdate(
      {},
      { $set: input },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    return profile;
  },
};
