"use strict";
/**
 * seed.ts — Seeds the database with test data.
 *
 * Usage:
 *   npm run seed
 *
 * Creates:
 *   - 1 organizer account  (organizer@example.com / Password123!)
 *   - 2 user accounts      (alice@example.com / Password123!)
 *                          (bob@example.com   / Password123!)
 *   - 4 sample events owned by the organizer
 *
 * Safe to run multiple times — uses INSERT ... ON CONFLICT DO NOTHING.
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bcrypt_1 = __importDefault(require("bcrypt"));
const database_1 = require("../src/config/database");
const SALT_ROUNDS = 12;
async function seed() {
    console.log('[SEED] Starting database seed...');
    const passwordHash = await bcrypt_1.default.hash('Password123!', SALT_ROUNDS);
    // ── Users ────────────────────────────────────────────────────────────────
    await database_1.pool.query(`
    INSERT INTO users (id, name, email, password_hash, role) VALUES
      ('00000000-0000-0000-0000-000000000001', 'Admin Organizer', 'organizer@example.com', $1, 'ORGANIZER'),
      ('00000000-0000-0000-0000-000000000002', 'Alice Smith',     'alice@example.com',     $1, 'USER'),
      ('00000000-0000-0000-0000-000000000003', 'Bob Jones',       'bob@example.com',       $1, 'USER')
    ON CONFLICT (email) DO NOTHING
  `, [passwordHash]);
    console.log('[SEED] ✓ Users seeded.');
    // ── Events ───────────────────────────────────────────────────────────────
    await database_1.pool.query(`
    INSERT INTO events (id, organizer_id, name, description, location, event_date, capacity) VALUES
      (
        '10000000-0000-0000-0000-000000000001',
        '00000000-0000-0000-0000-000000000001',
        'Tech Summit 2026',
        'A premier technology conference featuring the latest innovations in AI, cloud computing, and software engineering.',
        'Convention Center, Bangalore',
        NOW() + INTERVAL '30 days',
        100
      ),
      (
        '10000000-0000-0000-0000-000000000002',
        '00000000-0000-0000-0000-000000000001',
        'Jazz Night Live',
        'An unforgettable evening of live jazz music with world-renowned performers.',
        'Music Hall, Mumbai',
        NOW() + INTERVAL '15 days',
        50
      ),
      (
        '10000000-0000-0000-0000-000000000003',
        '00000000-0000-0000-0000-000000000001',
        'Python Workshop',
        'Hands-on workshop covering Python fundamentals, data analysis, and web development.',
        'TechHub, Chennai',
        NOW() + INTERVAL '7 days',
        30
      ),
      (
        '10000000-0000-0000-0000-000000000004',
        '00000000-0000-0000-0000-000000000001',
        'Express Bus: Bangalore to Mysore',
        'Comfortable luxury bus service with AC and WiFi. Departs at 6:00 AM.',
        'Majestic Bus Stand, Bangalore',
        NOW() + INTERVAL '3 days',
        40
      )
    ON CONFLICT (id) DO NOTHING
  `);
    console.log('[SEED] ✓ Events seeded.');
    console.log('[SEED] ─────────────────────────────────────────');
    console.log('[SEED] Seed complete! Test credentials:');
    console.log('[SEED]   Organizer: organizer@example.com / Password123!');
    console.log('[SEED]   User:      alice@example.com     / Password123!');
    console.log('[SEED]   User:      bob@example.com       / Password123!');
    console.log('[SEED] ─────────────────────────────────────────');
    await database_1.pool.end();
}
seed().catch((err) => {
    console.error('[SEED] Error:', err);
    process.exit(1);
});
//# sourceMappingURL=seed.js.map