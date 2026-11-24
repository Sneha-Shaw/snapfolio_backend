import { Profile } from '../models/Profile';
import type { ProfileUpdateInput } from '../validators/profile.validator';

export const profileService = {
  /** One profile per account — creates an empty one on first read. */
  async get(owner: string) {
    let profile = await Profile.findOne({ owner });
    if (!profile) profile = await Profile.create({ owner });
    return profile;
  },

  async update(owner: string, input: ProfileUpdateInput) {
    const profile = await Profile.findOneAndUpdate(
      { owner },
      { $set: input },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    return profile;
  },
};
