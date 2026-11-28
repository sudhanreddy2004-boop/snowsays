/**
 * password.ts — bcrypt password hashing and verification.
 *
 * We use bcrypt with 12 salt rounds which provides a strong defence against
 * brute-force attacks. Higher rounds = more secure but slower hashing.
 * 12 rounds is recommended for production in 2024–2026.
 */

import bcrypt from 'bcrypt';

const SALT_ROUNDS = 12;

/** Hashes a plain-text password. Returns the hash to store in the database. */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

/** Checks a plain-text password against a stored hash. Returns true if they match. */
export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
