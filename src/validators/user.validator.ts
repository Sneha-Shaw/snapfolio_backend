import { z } from 'zod';

export const userUpdateSchema = z.object({ isActive: z.boolean() });
