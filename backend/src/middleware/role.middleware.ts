/**
 * role.middleware.ts — Role-based authorization middleware.
 *
 * Usage:
 *   router.post('/events', authenticate, requireRole('ORGANIZER'), createEvent);
 *
 * This runs AFTER authenticate, so req.user is guaranteed to exist.
 * Returns 403 Forbidden if the user does not have the required role.
 */

import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';

export function requireRole(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(ApiError.unauthorized());
    }

    if (!roles.includes(req.user.role)) {
      return next(
        ApiError.forbidden(
          `This action requires one of the following roles: ${roles.join(', ')}.`
        )
      );
    }

    next();
  };
}
