/**
 * error.middleware.ts — Global error handler.
 *
 * Express calls this handler whenever next(error) is called.
 * It distinguishes between our expected API errors and unexpected crashes.
 *
 * Rules:
 * - ApiError instances are operational (expected) errors — return their status code.
 * - All other errors are unexpected crashes — return 500.
 * - Never expose stack traces or internal details in production.
 */

import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { ApiError } from '../utils/ApiError';
import { config } from '../config/env';

export function errorMiddleware(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // ── Zod validation errors ───────────────────────────────────────────────
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      error: 'Validation failed.',
      details: err.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
    return;
  }

  // ── Our custom API errors ───────────────────────────────────────────────
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      success: false,
      error: err.message,
    });
    return;
  }

  // ── Unexpected crashes ──────────────────────────────────────────────────
  const message = err instanceof Error ? err.message : 'An unexpected error occurred.';
  console.error('[ERROR] Unhandled error:', err);

  res.status(500).json({
    success: false,
    error: config.isProduction ? 'Internal server error.' : message,
  });
}
