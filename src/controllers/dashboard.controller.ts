import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { ownerOf } from '../middleware/owner';
import { ok } from '../utils/apiResponse';
import { Project } from '../models/Project';
import { Technology } from '../models/Technology';
import { Experience } from '../models/Experience';

/** Real, derived counts only — no fabricated metrics. */
export const getDashboardStats = asyncHandler(async (req: Request, res: Response) => {
  const owner = ownerOf(req);
  const [totalProjects, publishedProjects, draftProjects, featuredProjects, totalTechnologies, totalExperience, recentProjects] =
    await Promise.all([
      Project.countDocuments({ owner }),
      Project.countDocuments({ owner, published: true }),
      Project.countDocuments({ owner, published: false }),
      Project.countDocuments({ owner, featured: true }),
      Technology.countDocuments({ owner }),
      Experience.countDocuments({ owner }),
      Project.find({ owner }).sort({ updatedAt: -1 }).limit(5).select('title slug published featured updatedAt thumbnail'),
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
