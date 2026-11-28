/**
 * holds.test.ts — Tests for hold creation, expiration, and cancellation (G1, G2).
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../app';
import { pool } from '../config/database';
import { signToken } from '../utils/jwt';
import bcrypt from 'bcrypt';
import { v4 as uuid } from 'uuid';

// ── Setup helpers ─────────────────────────────────────────────────────────────

async function createUser(role = 'USER'): Promise<{ id: string; token: string }> {
  const id = uuid();
  const hash = await bcrypt.hash('Password123!', 12);
  await pool.query(
    `INSERT INTO users (id, name, email, password_hash, role) VALUES ($1, $2, $3, $4, $5)`,
    [id, 'Test User', `test.holds.${id}@example.com`, hash, role]
  );
  return { id, token: signToken({ userId: id, role }) };
}

async function createEvent(organizerId: string, capacity: number): Promise<string> {
  const { rows } = await pool.query(
    `INSERT INTO events (organizer_id, name, location, event_date, capacity)
     VALUES ($1, $2, $3, NOW() + INTERVAL '7 days', $4) RETURNING id`,
    [organizerId, 'Hold Test Event', 'Test City', capacity]
  );
  return rows[0].id as string;
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('Holds (G1 + G2)', () => {
  let userToken: string;
  let userId: string;
  let eventId: string;

  beforeAll(async () => {
    const organizer = await createUser('ORGANIZER');
    const user = await createUser('USER');
    userToken = user.token;
    userId = user.id;
    eventId = await createEvent(organizer.id, 10);
  });

  afterAll(async () => {
    await pool.query(`DELETE FROM holds WHERE user_id IN (
      SELECT id FROM users WHERE email LIKE 'test.holds.%'
    )`);
    await pool.query(`DELETE FROM events WHERE name = 'Hold Test Event'`);
    await pool.query(`DELETE FROM users WHERE email LIKE 'test.holds.%'`);
  });

  it('should create a hold for available seats', async () => {
    const res = await request(app)
      .post('/api/holds')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ event_id: eventId, quantity: 2 });

    expect(res.status).toBe(201);
    expect(res.body.data.hold.quantity).toBe(2);
    expect(res.body.data.hold.status).toBe('ACTIVE');
    expect(res.body.data.hold.expires_at).toBeDefined();
  });

  it('should reject hold with quantity 0', async () => {
    const res = await request(app)
      .post('/api/holds')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ event_id: eventId, quantity: 0 });

    expect(res.status).toBe(400);
  });

  it('should reject hold with negative quantity', async () => {
    const res = await request(app)
      .post('/api/holds')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ event_id: eventId, quantity: -1 });

    expect(res.status).toBe(400);
  });

  it('should reject hold when quantity exceeds availability', async () => {
    const smallEventId = await createEvent(
      (await createUser('ORGANIZER')).id,
      1
    );

    // Take the only seat.
    const holdRes = await request(app)
      .post('/api/holds')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ event_id: smallEventId, quantity: 1 });
    expect(holdRes.status).toBe(201);

    // Try to take another seat — should fail.
    const res = await request(app)
      .post('/api/holds')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ event_id: smallEventId, quantity: 1 });

    expect(res.status).toBe(409);
  });

  it('should cancel an ACTIVE hold', async () => {
    const holdRes = await request(app)
      .post('/api/holds')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ event_id: eventId, quantity: 1 });

    const holdId = holdRes.body.data.hold.id as string;

    const cancelRes = await request(app)
      .post(`/api/holds/${holdId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.data.status).toBe('CANCELLED');
  });

  it('should NOT allow cancelling another user\'s hold', async () => {
    const other = await createUser('USER');

    const holdRes = await request(app)
      .post('/api/holds')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ event_id: eventId, quantity: 1 });
    const holdId = holdRes.body.data.hold.id as string;

    // Other user tries to cancel.
    const res = await request(app)
      .post(`/api/holds/${holdId}/cancel`)
      .set('Authorization', `Bearer ${other.token}`);

    expect(res.status).toBe(403);
  });

  it('should release seats when a hold expires (G2)', async () => {
    // Insert a hold that is already expired.
    const { rows } = await pool.query(
      `INSERT INTO holds (user_id, event_id, quantity, expires_at)
       VALUES ($1, $2, 5, NOW() - INTERVAL '1 minute') RETURNING id`,
      [userId, eventId]
    );
    const expiredHoldId = rows[0].id as string;

    // The expired hold should NOT count against availability.
    const availRes = await request(app).get(`/api/events/${eventId}/availability`);
    // The 5 expired seats should be available again.
    // (Our lazy expiration fires on the next availability check inside a transaction.)
    // We verify by trying to hold those seats.
    const holdRes = await request(app)
      .post('/api/holds')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ event_id: eventId, quantity: 5 });

    // If G2 works correctly, this succeeds because expired holds are not counted.
    expect(holdRes.status).toBe(201);

    // Clean up.
    await pool.query(`DELETE FROM holds WHERE id = $1`, [expiredHoldId]);
  });
});
