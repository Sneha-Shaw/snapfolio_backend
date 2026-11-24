import { Technology } from '../models/Technology';
import { AppError } from '../utils/AppError';
import { slugify } from '../utils/slugify';
import type { TechnologyCreateInput, TechnologyUpdateInput } from '../validators/technology.validator';

export const technologyService = {
  async list(owner: string, includeDisabled = true) {
    const filter = includeDisabled ? { owner } : { owner, enabled: true };
    return Technology.find(filter).sort({ category: 1, displayOrder: 1, name: 1 });
  },

  async getById(owner: string, id: string) {
    const tech = await Technology.findOne({ _id: id, owner });
    if (!tech) throw AppError.notFound('Technology not found');
    return tech;
  },

  async create(owner: string, input: TechnologyCreateInput) {
    const slug = input.slug ? slugify(input.slug) : slugify(input.name);
    const icon = input.icon ? slugify(input.icon) : slug;
    const exists = await Technology.findOne({ owner, slug });
    if (exists) throw AppError.conflict(`A technology with slug "${slug}" already exists`);
    return Technology.create({ ...input, slug, icon, owner });
  },

  async update(owner: string, id: string, input: TechnologyUpdateInput) {
    const tech = await this.getById(owner, id);
    if (input.slug) input.slug = slugify(input.slug);
    if (input.icon) input.icon = slugify(input.icon);
    if (input.slug && input.slug !== tech.slug) {
      const clash = await Technology.findOne({ owner, slug: input.slug, _id: { $ne: id } });
      if (clash) throw AppError.conflict(`A technology with slug "${input.slug}" already exists`);
    }
    Object.assign(tech, input);
    await tech.save();
    return tech;
  },

  async remove(owner: string, id: string) {
    const tech = await this.getById(owner, id);
    await tech.deleteOne();
  },
};
