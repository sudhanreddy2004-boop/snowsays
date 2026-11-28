/**
 * jwt.ts — Utility functions for creating and verifying JSON Web Tokens.
 *
 * JWTs are used to authenticate users after login.
 * The token contains the user's ID and role encoded inside it.
 * The secret key makes it impossible to forge a token without knowing the secret.
 */

import jwt from 'jsonwebtoken';
import { config } from '../config/env';

export interface JwtPayload {
  userId: string;
  role: string;
}

/**
 * Creates a signed JWT for the given user.
 * The token expires based on JWT_EXPIRES_IN config (default: 7 days).
 */
export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  });
}

/**
 * Verifies and decodes a JWT.
 * Throws if the token is invalid or expired.
 */
export function verifyToken(token: string): JwtPayload {
  const decoded = jwt.verify(token, config.jwtSecret) as JwtPayload;
  return decoded;
}
