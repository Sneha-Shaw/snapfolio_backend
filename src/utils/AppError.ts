/**
 * A typed, operational error safe to surface to the client via its
 * `message`. Anything thrown that is NOT an AppError is treated as an
 * unexpected internal failure and never leaks its message to the response.
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational = true;
  public readonly details?: unknown;

  constructor(message: string, statusCode = 400, details?: unknown) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
    Error.captureStackTrace?.(this, AppError);
  }

  static badRequest(message = 'Bad request', details?: unknown) {
    return new AppError(message, 400, details);
  }
  static unauthorized(message = 'Unauthorized') {
    return new AppError(message, 401);
  }
  static forbidden(message = 'Forbidden') {
    return new AppError(message, 403);
  }
  static notFound(message = 'Not found') {
    return new AppError(message, 404);
  }
  static conflict(message = 'Conflict', details?: unknown) {
    return new AppError(message, 409, details);
  }
  static tooMany(message = 'Too many requests') {
    return new AppError(message, 429);
  }
}
