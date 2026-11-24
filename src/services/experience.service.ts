import { Experience } from '../models/Experience';
import { AppError } from '../utils/AppError';
import type { ExperienceCreateInput } from '../validators/experience.validator';

const POPULATE = { path: 'technologies', select: 'name slug icon category' };

export const experienceService = {
  async list(owner: string) {
    return Experience.find({ owner }).sort({ displayOrder: 1, startDate: -1 }).populate(POPULATE);
  },
  async getById(owner: string, id: string) {
    const item = await Experience.findOne({ _id: id, owner }).populate(POPULATE);
    if (!item) throw AppError.notFound('Experience entry not found');
    return item;
  },
  async create(owner: string, input: ExperienceCreateInput) {
    const item = await Experience.create({ ...input, owner });
    return item.populate(POPULATE);
  },
  async update(owner: string, id: string, input: Partial<ExperienceCreateInput>) {
    const item = await Experience.findOne({ _id: id, owner });
    if (!item) throw AppError.notFound('Experience entry not found');
    Object.assign(item, input);
    await item.save();
    return item.populate(POPULATE);
  },
  async remove(owner: string, id: string) {
    const item = await Experience.findOne({ _id: id, owner });
    if (!item) throw AppError.notFound('Experience entry not found');
    await item.deleteOne();
  },
};
