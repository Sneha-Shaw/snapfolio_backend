import { Education } from '../models/Education';
import { AppError } from '../utils/AppError';
import type { EducationCreateInput } from '../validators/education.validator';

export const educationService = {
  async list(owner: string) {
    return Education.find({ owner }).sort({ displayOrder: 1, startDate: -1 });
  },
  async getById(owner: string, id: string) {
    const item = await Education.findOne({ _id: id, owner });
    if (!item) throw AppError.notFound('Education entry not found');
    return item;
  },
  async create(owner: string, input: EducationCreateInput) {
    return Education.create({ ...input, owner });
  },
  async update(owner: string, id: string, input: Partial<EducationCreateInput>) {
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
