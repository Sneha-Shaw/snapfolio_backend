import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { ok } from '../utils/apiResponse';
import { Project } from '../models/Project';
import { Technology } from '../models/Technology';
import { Experience } from '../models/Experience';

/** Real, derived counts only — no fabricated metrics. */
export const getDashboardStats = asyncHandler(async (_req: Request, res: Response) => {
  const [totalProjects, publishedProjects, draftProjects, featuredProjects, totalTechnologies, totalExperience, recentProjects] =
    await Promise.all([
      Project.countDocuments(),
      Project.countDocuments({ published: true }),
      Project.countDocuments({ published: false }),
      Project.countDocuments({ featured: true }),
      Technology.countDocuments(),
      Experience.countDocuments(),
      Project.find().sort({ updatedAt: -1 }).limit(5).select('title slug published featured updatedAt thumbnail'),
    ]);

  return ok(res, {
    totalProjects,
    publishedProjects,
    draftProjects,
    featuredProjects,
    totalTechnologies,
    totalExperience,
    recentProjects,
  });
});
