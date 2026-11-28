/**
 * concurrency.test.ts — THE MOST IMPORTANT TEST.
 *
 * Tests that G1 (no overselling) holds under concurrent load.
 *
 * Scenario A (1 seat):
 *   - Create an event with capacity 1.
 *   - Send 50 simultaneous hold requests from different users.
 *   - Expected: Exactly 1 succeeds, 49 fail with 409.
 *   - Database must show exactly 1 active hold, 0 available seats.
 *
 * Scenario B (10 seats):
 *   - Create an event with capacity 10.
 *   - Send 50 simultaneous requests.
 *   - Expected: Exactly 10 succeed, 40 fail.
 *   - Database must show exactly 10 active holds, 0 available seats.
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../app';
import { pool } from '../config/database';

// ── Helpers ───────────────────────────────────────────────────────────────────

async function registerUser(email: string): Promise<string> {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Concurrent User',
    email,
    password: 'Password123!',
    confirmPassword: 'Password123!',
  });
  if (res.status !== 201) throw new Error(`Registration failed: ${JSON.stringify(res.body)}`);
  return res.body.data.token as string;
}

async function createOrganizerAndEvent(capacity: number): Promise<{ eventId: string; organizerToken: string }> {
  // Create organizer directly in DB (since public registration is USER only).
  const bcrypt = await import('bcrypt');
  const hash = await bcrypt.hash('Password123!', 12);
  const { v4: uuid } = await import('uuid');
  const orgId = uuid();
  await pool.query(
    `INSERT INTO users (id, name, email, password_hash, role) VALUES ($1, $2, $3, $4, 'ORGANIZER')
     ON CONFLICT (email) DO UPDATE SET id = EXCLUDED.id RETURNING id`,
    [orgId, 'Test Organizer', `org.concurrent.${orgId}@example.com`, hash]
  );
  const { signToken } = await import('../utils/jwt');
  const organizerToken = signToken({ userId: orgId, role: 'ORGANIZER' });

  const eventRes = await request(app)
    .post('/api/events')
    .set('Authorization', `Bearer ${organizerToken}`)
    .send({
      name: `Concurrent Test Event (cap=${capacity})`,
      description: 'Concurrency test',
      location: 'Test Location',
      event_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      capacity,
    });

  if (eventRes.status !== 201) throw new Error(`Event creation failed: ${JSON.stringify(eventRes.body)}`);
  return { eventId: eventRes.body.data.id as string, organizerToken };
}

// ── Test Suite ────────────────────────────────────────────────────────────────

describe('Concurrency Tests (G1 — No Overselling)', () => {
  const NUM_USERS = 50;
  let userTokens: string[] = [];

  beforeAll(async () => {
    // Pre-register all test users.
    console.log(`[CONCURRENCY TEST] Registering ${NUM_USERS} test users...`);
    const registrations = Array.from({ length: NUM_USERS }, (_, i) =>
      registerUser(`test.concurrent.${i}.${Date.now()}@example.com`)
    );
    userTokens = await Promise.all(registrations);
    console.log(`[CONCURRENCY TEST] ${NUM_USERS} users registered.`);
  }, 60_000);

  afterAll(async () => {
    await pool.query("DELETE FROM users WHERE email LIKE 'test.concurrent.%'");
    await pool.query("DELETE FROM events WHERE name LIKE 'Concurrent Test Event%'");
  });

  // ── Scenario A: 1 seat, 50 users ──────────────────────────────────────────

  it(
    'Scenario A: 50 users compete for 1 seat — exactly 1 succeeds',
    async () => {
      const { eventId } = await createOrganizerAndEvent(1);

      // Send all 50 requests simultaneously.
      const requests = userTokens.map((token) =>
        request(app)
          .post('/api/holds')
          .set('Authorization', `Bearer ${token}`)
          .send({ event_id: eventId, quantity: 1 })
      );

      const responses = await Promise.all(requests);

      const successes = responses.filter((r) => r.status === 201);
      const conflicts = responses.filter((r) => r.status === 409);

      console.log(`[CONCURRENCY A] Successes: ${successes.length}, Conflicts: ${conflicts.length}`);

      // CRITICAL ASSERTION: Exactly 1 request should succeed.
      expect(successes.length).toBe(1);
      expect(conflicts.length).toBe(49);

      // Verify database state directly.
      const { rows: holdRows } = await pool.query(
        "SELECT COUNT(*) as count FROM holds WHERE event_id = $1 AND status = 'ACTIVE' AND expires_at > NOW()",
        [eventId]
      );
      expect(parseInt(holdRows[0].count)).toBe(1);

      // Verify availability via API.
      const availRes = await request(app).get(`/api/events/${eventId}/availability`);
      expect(availRes.body.data.available).toBe(0);
      expect(availRes.body.data.active_holds).toBe(1);
    },
    60_000
  );

  // ── Scenario B: 10 seats, 50 users ───────────────────────────────────────

  it(
    'Scenario B: 50 users compete for 10 seats — exactly 10 succeed',
    async () => {
      const { eventId } = await createOrganizerAndEvent(10);

      const requests = userTokens.map((token) =>
        request(app)
          .post('/api/holds')
          .set('Authorization', `Bearer ${token}`)
          .send({ event_id: eventId, quantity: 1 })
      );

      const responses = await Promise.all(requests);

      const successes = responses.filter((r) => r.status === 201);
      const conflicts = responses.filter((r) => r.status === 409);

      console.log(`[CONCURRENCY B] Successes: ${successes.length}, Conflicts: ${conflicts.length}`);

      // CRITICAL ASSERTION: Exactly 10 requests should succeed.
      expect(successes.length).toBe(10);
      expect(conflicts.length).toBe(40);

      // Database state check.
      const { rows } = await pool.query(
        "SELECT COUNT(*) as count FROM holds WHERE event_id = $1 AND status = 'ACTIVE' AND expires_at > NOW()",
        [eventId]
      );
      expect(parseInt(rows[0].count)).toBe(10);

      const availRes = await request(app).get(`/api/events/${eventId}/availability`);
      expect(availRes.body.data.available).toBe(0);
    },
    60_000
  );
});
