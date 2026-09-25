import { SocialLink } from '../models/SocialLink';
import { AppError } from '../utils/AppError';
import type { SocialLinkCreateInput } from '../validators/socialLink.validator';

export const socialLinkService = {
  async list(includeDisabled = true) {
    const filter = includeDisabled ? {} : { enabled: true };
    return SocialLink.find(filter).sort({ displayOrder: 1 });
  },
  async getById(id: string) {
    const item = await SocialLink.findById(id);
    if (!item) throw AppError.notFound('Social link not found');
    return item;
  },
  async create(input: SocialLinkCreateInput) {
    return SocialLink.create(input);
  },
  async update(id: string, input: Partial<SocialLinkCreateInput>) {
    const item = await this.getById(id);
    Object.assign(item, input);
    await item.save();
    return item;
  },
  async remove(id: string) {
    const item = await this.getById(id);
    await item.deleteOne();
  },
};
