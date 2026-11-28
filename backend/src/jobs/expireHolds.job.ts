/**
 * expireHolds.job.ts — Background job that periodically expires overdue holds.
 *
 * G2 — AUTOMATIC HOLD EXPIRATION (background sweep):
 * Even if no one requests availability for an event, this job ensures
 * that expired holds are marked as EXPIRED within ~30 seconds.
 *
 * This runs alongside the lazy expiration (which fires on every availability
 * check inside a transaction). Both are needed for complete coverage.
 */

import { holdRepository } from '../repositories/hold.repository';
import { pool, withTransaction } from '../config/database';
import { eventRepository } from '../repositories/event.repository';

const JOB_INTERVAL_MS = 30_000; // Run every 30 seconds.

let jobInterval: NodeJS.Timeout | null = null;

async function expireOverdueWithEventLocks(): Promise<number> {
  const { rows } = await pool.query<{ event_id: string }>(`
    SELECT DISTINCT event_id
    FROM holds
    WHERE status = 'ACTIVE' AND expires_at <= NOW()
  `);

  let expiredCount = 0;
  for (const row of rows) {
    expiredCount += await withTransaction(async (client) => {
      await eventRepository.lockForUpdate(client, row.event_id);
      const before = await client.query<{ count: string }>(`
        SELECT COUNT(*) AS count
        FROM holds
        WHERE event_id = $1 AND status = 'ACTIVE' AND expires_at <= NOW()
      `, [row.event_id]);
      await holdRepository.expireOverdueForEvent(client, row.event_id);
      return parseInt(before.rows[0].count, 10);
    });
  }
  return expiredCount;
}

/**
 * Starts the background expiry job.
 * Call this once when the server starts.
 */
export function startExpireHoldsJob(): void {
  if (jobInterval) {
    console.warn('[JOB] expireHolds job is already running.');
    return;
  }

  console.log('[JOB] Starting hold expiry job (every 30 seconds)...');

  jobInterval = setInterval(async () => {
    try {
      const count = await expireOverdueWithEventLocks();
      if (count > 0) {
        console.log(`[JOB] Expired ${count} overdue hold(s).`);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`[JOB] Hold expiry error: ${message}`);
      // We log the error but do NOT crash the job — it will retry on the next tick.
    }
  }, JOB_INTERVAL_MS);

  // Run immediately on start to clean up any holds from before restart.
  expireOverdueWithEventLocks().then((count) => {
    if (count > 0) {
      console.log(`[JOB] Initial sweep expired ${count} overdue hold(s).`);
    }
  }).catch(console.error);
}

/**
 * Stops the background expiry job.
 * Call this during graceful shutdown.
 */
export function stopExpireHoldsJob(): void {
  if (jobInterval) {
    clearInterval(jobInterval);
    jobInterval = null;
    console.log('[JOB] Hold expiry job stopped.');
  }
}
