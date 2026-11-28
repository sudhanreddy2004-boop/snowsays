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
export {};
//# sourceMappingURL=migrate.d.ts.map