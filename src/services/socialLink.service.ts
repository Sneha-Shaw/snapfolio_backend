import { SocialLink } from '../models/SocialLink';
import { AppError } from '../utils/AppError';
import type { SocialLinkCreateInput } from '../validators/socialLink.validator';

export const socialLinkService = {
  async list(owner: string, includeDisabled = true) {
    const filter = includeDisabled ? { owner } : { owner, enabled: true };
    return SocialLink.find(filter).sort({ displayOrder: 1 });
  },
  async getById(owner: string, id: string) {
    const item = await SocialLink.findOne({ _id: id, owner });
    if (!item) throw AppError.notFound('Social link not found');
    return item;
  },
  async create(owner: string, input: SocialLinkCreateInput) {
    return SocialLink.create({ ...input, owner });
  },
  async update(owner: string, id: string, input: Partial<SocialLinkCreateInput>) {
    const item = await this.getById(owner, id);
    Object.assign(item, input);
    await item.save();
    return item;
  },
  async remove(owner: string, id: string) {
    const item = await this.getById(owner, id);
    await item.deleteOne();
  },
};
