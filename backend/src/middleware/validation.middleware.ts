/**
 * validation.middleware.ts — Zod schema validation middleware factory.
 *
 * Usage:
 *   router.post('/register', validate(registerSchema), authController.register);
 *
 * Validates req.body against the given Zod schema.
 * On failure, throws a ZodError which the global error handler converts to 400.
 */

import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

export function validate(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      // parse() throws ZodError if validation fails.
      // We replace req.body with the parsed (and coerced) value.
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      next(err);
    }
  };
}
