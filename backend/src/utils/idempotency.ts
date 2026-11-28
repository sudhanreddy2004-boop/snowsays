/**
 * idempotency.ts — Hashing utility for idempotency request comparison.
 *
 * When a client retries a booking confirmation:
 *   - Same key + same request body hash → return the original booking
 *   - Same key + different request body → return 409 Conflict
 *
 * We use a simple hash of the JSON body for comparison.
 */

import crypto from 'crypto';

/**
 * Hashes an object to a hex string.
 * Used to detect if the same idempotency key is being reused with a different payload.
 */
export function hashRequestBody(body: Record<string, unknown>): string {
  const json = JSON.stringify(body, Object.keys(body).sort());
  return crypto.createHash('sha256').update(json).digest('hex');
}
