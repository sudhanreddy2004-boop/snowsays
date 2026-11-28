/**
 * database.ts — PostgreSQL connection pool.
 *
 * We use a connection pool rather than creating a new connection for
 * every request. This is much more efficient and handles concurrent
 * requests correctly.
 *
 * For transactions we call pool.connect() to get a dedicated client,
 * perform our queries, then release it back to the pool.
 */

import { Pool, PoolClient } from 'pg';
import { config } from './env';

// Create the shared connection pool.
// All database queries go through this pool.
export const pool = new Pool({
  connectionString: config.databaseUrl,
  // SSL is required for Neon (cloud PostgreSQL) in production.
  ssl: config.isProduction ? { rejectUnauthorized: false } : false,
  // Keep up to 10 connections open at once.
  max: 10,
  // If a connection is idle for 30 seconds, close it.
  idleTimeoutMillis: 30000,
  // If we can't connect within 2 seconds, fail fast.
  connectionTimeoutMillis: 2000,
});

// Log any unexpected pool-level errors (e.g. database restarts).
pool.on('error', (err) => {
  console.error('[DB] Unexpected pool error:', err.message);
});

/**
 * Runs a database query using the shared pool.
 * Use this for simple, non-transactional queries.
 */
export async function query<T = Record<string, unknown>>(
  sql: string,
  params?: unknown[]
): Promise<{ rows: T[]; rowCount: number | null }> {
  const result = await pool.query(sql, params);
  return { rows: result.rows as T[], rowCount: result.rowCount };
}

/**
 * Runs a function inside a database transaction.
 *
 * Usage:
 *   const result = await withTransaction(async (client) => {
 *     await client.query('UPDATE ...');
 *     return await client.query('SELECT ...');
 *   });
 *
 * If the callback throws, the transaction is automatically rolled back.
 * If it succeeds, the transaction is committed.
 */
export async function withTransaction<T>(
  callback: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    // Always release the client back to the pool.
    client.release();
  }
}

/**
 * Tests that the database connection is working.
 * Called at application startup.
 */
export async function testConnection(): Promise<void> {
  const { rows } = await query<{ now: string }>('SELECT NOW() as now');
  console.log(`[DB] Connected to PostgreSQL. Server time: ${rows[0].now}`);
}
