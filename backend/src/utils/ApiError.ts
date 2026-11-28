/**
 * ApiError.ts — Custom error class for all API errors.
 *
 * We use this throughout the application so that the error middleware
 * can distinguish between expected API errors (like "seat not available")
 * and unexpected crashes, and respond with the right HTTP status code.
 */

export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(statusCode: number, message: string, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    // Restore the prototype chain for instanceof checks.
    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace(this);
  }

  // ── Convenience factories ───────────────────────────────────────────────

  static badRequest(message: string): ApiError {
    return new ApiError(400, message);
  }

  static unauthorized(message = 'Unauthorized'): ApiError {
    return new ApiError(401, message);
  }

  static forbidden(message = 'Forbidden'): ApiError {
    return new ApiError(403, message);
  }

  static notFound(message = 'Not found'): ApiError {
    return new ApiError(404, message);
  }

  static conflict(message: string): ApiError {
    return new ApiError(409, message);
  }

  static internal(message = 'Internal server error'): ApiError {
    return new ApiError(500, message, false);
  }
}
