/**
 * auth.middleware.ts — Verifies the JWT on every protected route.
 *
 * How it works:
 * 1. The client sends the token in the Authorization header: "Bearer <token>"
 * 2. We extract and verify the token using our JWT secret.
 * 3. We attach the decoded payload (userId, role) to req.user.
 * 4. The next handler can read req.user.userId without touching the request body.
 *
 * SECURITY: We NEVER use user IDs from the request body for authorization.
 * We always use req.user.userId which comes from the verified JWT.
 */

import { Request, Response, NextFunction } from 'express';
import { verifyToken, JwtPayload } from '../utils/jwt';
import { ApiError } from '../utils/ApiError';

// Extend Express's Request type to include our decoded user payload.
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  // The header must be in the format: "Bearer <token>"
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(ApiError.unauthorized('No authentication token provided.'));
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = verifyToken(token);
    req.user = payload; // Attach to request for downstream handlers.
    next();
  } catch {
    next(ApiError.unauthorized('Invalid or expired token.'));
  }
}
