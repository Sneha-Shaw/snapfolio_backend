import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';
import { AppError } from '../utils/AppError';

type Target = 'body' | 'query' | 'params';

/** Validates `req[target]` against a Zod schema and replaces it with the parsed (typed, defaulted) value. */
export const validate =
  (schema: ZodType, target: Target = 'body') =>
  (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      const details = result.error.issues.map((i) => ({
        path: i.path.join('.'),
        message: i.message,
      }));
      return next(AppError.badRequest('Validation failed', details));
    }
    (req as unknown as Record<Target, unknown>)[target] = result.data;
    next();
  };
