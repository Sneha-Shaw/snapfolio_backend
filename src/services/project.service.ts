import { Project } from '../models/Project';
import { AppError } from '../utils/AppError';
import { slugify } from '../utils/slugify';
import { storageService } from './storage.service';
import type { ProjectCreateInput, ProjectUpdateInput } from '../validators/project.validator';

const PUBLIC_POPULATE = { path: 'technologies', select: 'name slug icon category documentationUrl' };

export const projectService = {
  /** Public listing — published only, respects displayOrder. */
  async listPublic(owner: string) {
    return Project.find({ owner, published: true }).sort({ displayOrder: 1, createdAt: -1 }).populate(PUBLIC_POPULATE);
  },

  /** Admin listing — everything, with lightweight search/filter/pagination. */
  async listAdmin(owner: string, opts: { search?: string; published?: boolean; page: number; limit: number }) {
    const filter: Record<string, unknown> = { owner };
    if (typeof opts.published === 'boolean') filter.published = opts.published;
    if (opts.search) filter.$text = { $search: opts.search };

    const skip = (opts.page - 1) * opts.limit;
    const [items, total] = await Promise.all([
      Project.find(filter)
        .sort({ displayOrder: 1, createdAt: -1 })
        .skip(skip)
        .limit(opts.limit)
        .populate(PUBLIC_POPULATE),
      Project.countDocuments(filter),
    ]);

    return { items, total, page: opts.page, limit: opts.limit, pages: Math.max(1, Math.ceil(total / opts.limit)) };
  },

  async getBySlugPublic(owner: string, slug: string) {
    const project = await Project.findOne({ owner, slug, published: true }).populate(PUBLIC_POPULATE);
    if (!project) throw AppError.notFound('Project not found');
    return project;
  },

  async getByIdAdmin(owner: string, id: string) {
    const project = await Project.findOne({ _id: id, owner }).populate(PUBLIC_POPULATE);
    if (!project) throw AppError.notFound('Project not found');
    return project;
  },

  async create(owner: string, input: ProjectCreateInput) {
    const slug = input.slug ? slugify(input.slug) : slugify(input.title);
    const clash = await Project.findOne({ owner, slug });
    if (clash) throw AppError.conflict(`A project with slug "${slug}" already exists`);
    const project = await Project.create({ ...input, slug, owner });
    return project.populate(PUBLIC_POPULATE);
  },

  async update(owner: string, id: string, input: ProjectUpdateInput) {
    const project = await Project.findOne({ _id: id, owner });
    if (!project) throw AppError.notFound('Project not found');

    if (input.slug) {
      const slug = slugify(input.slug);
      if (slug !== project.slug) {
        const clash = await Project.findOne({ owner, slug, _id: { $ne: id } });
        if (clash) throw AppError.conflict(`A project with slug "${slug}" already exists`);
      }
      input.slug = slug;
    }

    Object.assign(project, input);
    await project.save();
    return project.populate(PUBLIC_POPULATE);
  },

  async remove(owner: string, id: string) {
    const project = await Project.findOne({ _id: id, owner });
    if (!project) throw AppError.notFound('Project not found');

    // Best-effort cleanup of remote assets — never block deletion on storage errors.
    const publicIds = [project.thumbnail?.publicId, ...project.images.map((img) => img.publicId)].filter(
      (id): id is string => Boolean(id)
    );
    await Promise.allSettled(publicIds.map((pid) => storageService.deleteImage(pid)));

    await project.deleteOne();
  },

  async reorder(owner: string, items: Array<{ id: string; displayOrder: number }>) {
    await Promise.all(
      items.map(({ id, displayOrder }) => Project.updateOne({ _id: id, owner }, { $set: { displayOrder } }))
    );
  },
};
