import { Experience } from '../models/Experience';
import { AppError } from '../utils/AppError';
import type { ExperienceCreateInput } from '../validators/experience.validator';

const POPULATE = { path: 'technologies', select: 'name slug icon category' };

export const experienceService = {
  async list() {
    return Experience.find().sort({ displayOrder: 1, startDate: -1 }).populate(POPULATE);
  },
  async getById(id: string) {
    const item = await Experience.findById(id).populate(POPULATE);
    if (!item) throw AppError.notFound('Experience entry not found');
    return item;
  },
  async create(input: ExperienceCreateInput) {
    const item = await Experience.create(input);
    return item.populate(POPULATE);
  },
  async update(id: string, input: Partial<ExperienceCreateInput>) {
    const item = await Experience.findById(id);
    if (!item) throw AppError.notFound('Experience entry not found');
    Object.assign(item, input);
    await item.save();
    return item.populate(POPULATE);
  },
  async remove(id: string) {
    const item = await Experience.findById(id);
    if (!item) throw AppError.notFound('Experience entry not found');
    await item.deleteOne();
  },
};
