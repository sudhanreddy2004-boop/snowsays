"use strict";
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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const database_1 = require("../src/config/database");
async function runMigrations() {
    const migrationsDir = path_1.default.join(__dirname, '..', 'migrations');
    // Read all .sql files and sort them so they run in order (001, 002, ...).
    const files = fs_1.default
        .readdirSync(migrationsDir)
        .filter((f) => f.endsWith('.sql'))
        .sort();
    console.log(`[MIGRATE] Found ${files.length} migration files.`);
    for (const file of files) {
        const filePath = path_1.default.join(migrationsDir, file);
        const sql = fs_1.default.readFileSync(filePath, 'utf-8');
        console.log(`[MIGRATE] Running: ${file}`);
        try {
            await database_1.pool.query(sql);
            console.log(`[MIGRATE] ✓ ${file} completed.`);
        }
        catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            console.error(`[MIGRATE] ✗ ${file} FAILED: ${message}`);
            process.exit(1);
        }
    }
    console.log('[MIGRATE] All migrations completed successfully.');
    await database_1.pool.end();
}
runMigrations().catch((err) => {
    console.error('[MIGRATE] Unexpected error:', err);
    process.exit(1);
});
//# sourceMappingURL=migrate.js.map