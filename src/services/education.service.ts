import { Education } from '../models/Education';
import { AppError } from '../utils/AppError';
import type { EducationCreateInput } from '../validators/education.validator';

export const educationService = {
  async list() {
    return Education.find().sort({ displayOrder: 1, startDate: -1 });
  },
  async getById(id: string) {
    const item = await Education.findById(id);
    if (!item) throw AppError.notFound('Education entry not found');
    return item;
  },
  async create(input: EducationCreateInput) {
    return Education.create(input);
  },
  async update(id: string, input: Partial<EducationCreateInput>) {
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
