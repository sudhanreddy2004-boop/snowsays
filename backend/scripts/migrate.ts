/**
 * migrate.ts — Runs all SQL migration files in order.
 *
 * Usage:
 *   npm run migrate
 *
 * This script reads every .sql file from the migrations/ folder in
 * alphabetical order and executes them against the configured database.
 * It is safe to run multiple times because all migrations use
 * CREATE TABLE IF NOT EXISTS.
 */

import fs from 'fs';
import path from 'path';
import { pool } from '../src/config/database';

async function runMigrations(): Promise<void> {
  const migrationsDir = path.join(__dirname, '..', 'migrations');

  // Read all .sql files and sort them so they run in order (001, 002, ...).
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  console.log(`[MIGRATE] Found ${files.length} migration files.`);

  for (const file of files) {
    const filePath = path.join(migrationsDir, file);
    const sql = fs.readFileSync(filePath, 'utf-8');

    console.log(`[MIGRATE] Running: ${file}`);
    try {
      await pool.query(sql);
      console.log(`[MIGRATE] ✓ ${file} completed.`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`[MIGRATE] ✗ ${file} FAILED: ${message}`);
      process.exit(1);
    }
  }

  console.log('[MIGRATE] All migrations completed successfully.');
  await pool.end();
}

runMigrations().catch((err) => {
  console.error('[MIGRATE] Unexpected error:', err);
  process.exit(1);
});
