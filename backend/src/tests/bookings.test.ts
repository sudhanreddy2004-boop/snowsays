/**
 * bookings.test.ts — Tests for booking confirmation, idempotency, and cancellation (G3, G4).
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { v4 as uuid } from 'uuid';
import app from '../app';
import { pool } from '../config/database';
import { signToken } from '../utils/jwt';
import bcrypt from 'bcrypt';

// ── Helpers ───────────────────────────────────────────────────────────────────

async function createUser(role = 'USER'): Promise<{ id: string; token: string }> {
  const id = uuid();
  const hash = await bcrypt.hash('Password123!', 12);
  await pool.query(
    `INSERT INTO users (id, name, email, password_hash, role) VALUES ($1, $2, $3, $4, $5)`,
    [id, 'Booking Test User', `test.bookings.${id}@example.com`, hash, role]
  );
  return { id, token: signToken({ userId: id, role }) };
}

async function createEvent(organizerId: string, capacity: number): Promise<string> {
  const { rows } = await pool.query(
    `INSERT INTO events (organizer_id, name, location, event_date, capacity)
     VALUES ($1, $2, 'Test City', NOW() + INTERVAL '7 days', $3) RETURNING id`,
    [organizerId, 'Booking Test Event', capacity]
  );
  return rows[0].id as string;
}

async function createHold(token: string, eventId: string, quantity = 1): Promise<string> {
  const res = await request(app)
    .post('/api/holds')
    .set('Authorization', `Bearer ${token}`)
    .send({ event_id: eventId, quantity });
  if (res.status !== 201) throw new Error(`Hold creation failed: ${JSON.stringify(res.body)}`);
  return res.body.data.hold.id as string;
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('Bookings (G3 — Idempotency + G4 — Ownership)', () => {
  let user: { id: string; token: string };
  let otherUser: { id: string; token: string };
  let eventId: string;

  beforeAll(async () => {
    const organizer = await createUser('ORGANIZER');
    user = await createUser('USER');
    otherUser = await createUser('USER');
    eventId = await createEvent(organizer.id, 20);
  });

  afterAll(async () => {
    await pool.query(`DELETE FROM idempotency_keys WHERE user_id IN (
      SELECT id FROM users WHERE email LIKE 'test.bookings.%'
    )`);
    await pool.query(`DELETE FROM bookings WHERE user_id IN (
      SELECT id FROM users WHERE email LIKE 'test.bookings.%'
    )`);
    await pool.query(`DELETE FROM holds WHERE user_id IN (
      SELECT id FROM users WHERE email LIKE 'test.bookings.%'
    )`);
    await pool.query(`DELETE FROM events WHERE name = 'Booking Test Event'`);
    await pool.query(`DELETE FROM users WHERE email LIKE 'test.bookings.%'`);
  });

  // ── Basic confirmation ────────────────────────────────────────────────────

  it('should confirm a hold into a booking', async () => {
    const holdId = await createHold(user.token, eventId);
    const idempotencyKey = uuid();

    const res = await request(app)
      .post(`/api/holds/${holdId}/confirm`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ idempotency_key: idempotencyKey });

    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe('CONFIRMED');
    expect(res.body.data.hold_id).toBe(holdId);
  });

  // ── G3: Idempotency ───────────────────────────────────────────────────────

  it('G3: Same idempotency key + same body returns original booking (idempotent)', async () => {
    const holdId = await createHold(user.token, eventId);
    const idempotencyKey = uuid();
    const body = { idempotency_key: idempotencyKey };

    // First request.
    const first = await request(app)
      .post(`/api/holds/${holdId}/confirm`)
      .set('Authorization', `Bearer ${user.token}`)
      .send(body);
    expect(first.status).toBe(201);

    // Second request with the SAME key and body.
    const second = await request(app)
      .post(`/api/holds/${holdId}/confirm`)
      .set('Authorization', `Bearer ${user.token}`)
      .send(body);

    // Should return 200 (idempotent response), same booking ID.
    expect(second.status).toBe(200);
    expect(second.body.data.id).toBe(first.body.data.id);
  });

  it('G3: Same idempotency key with different body returns 409', async () => {
    const holdId1 = await createHold(user.token, eventId);
    const holdId2 = await createHold(user.token, eventId);
    const idempotencyKey = uuid();

    // First request with hold1.
    await request(app)
      .post(`/api/holds/${holdId1}/confirm`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ idempotency_key: idempotencyKey });

    // Second request: same key but different hold_id (different payload).
    const res = await request(app)
      .post(`/api/holds/${holdId2}/confirm`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ idempotency_key: idempotencyKey });

    expect(res.status).toBe(409);
  });

  it('should reject confirmation of an expired hold', async () => {
    // Insert an expired hold directly.
    const { rows } = await pool.query(
      `INSERT INTO holds (user_id, event_id, quantity, expires_at, status)
       VALUES ($1, $2, 1, NOW() - INTERVAL '1 minute', 'ACTIVE') RETURNING id`,
      [user.id, eventId]
    );
    const expiredHoldId = rows[0].id as string;

    const res = await request(app)
      .post(`/api/holds/${expiredHoldId}/confirm`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ idempotency_key: uuid() });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/expired/i);
  });

  // ── G4: Ownership ─────────────────────────────────────────────────────────

  it('G4: User cannot confirm another user\'s hold', async () => {
    const holdId = await createHold(user.token, eventId);

    const res = await request(app)
      .post(`/api/holds/${holdId}/confirm`)
      .set('Authorization', `Bearer ${otherUser.token}`)
      .send({ idempotency_key: uuid() });

    expect(res.status).toBe(403);
  });

  it('G4: User cannot cancel another user\'s booking', async () => {
    const holdId = await createHold(user.token, eventId);
    const confirmRes = await request(app)
      .post(`/api/holds/${holdId}/confirm`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ idempotency_key: uuid() });

    const bookingId = confirmRes.body.data.id as string;

    const res = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${otherUser.token}`);

    // Returns 404 (we don't reveal existence to other users).
    expect(res.status).toBe(404);
  });

  // ── Booking cancellation ──────────────────────────────────────────────────

  it('should cancel a confirmed booking and release seats', async () => {
    const holdId = await createHold(user.token, eventId);
    const confirmRes = await request(app)
      .post(`/api/holds/${holdId}/confirm`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ idempotency_key: uuid() });

    const bookingId = confirmRes.body.data.id as string;

    // Check availability before cancel.
    const beforeRes = await request(app).get(`/api/events/${eventId}/availability`);
    const beforeAvailable = beforeRes.body.data.available as number;

    // Cancel the booking.
    const cancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${user.token}`);

    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.data.status).toBe('CANCELLED');

    // Availability should increase by 1.
    const afterRes = await request(app).get(`/api/events/${eventId}/availability`);
    expect(afterRes.body.data.available).toBe(beforeAvailable + 1);
  });

  // ── My bookings ───────────────────────────────────────────────────────────

  it('should return only the authenticated user\'s bookings', async () => {
    const res = await request(app)
      .get('/api/bookings/my')
      .set('Authorization', `Bearer ${user.token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);

    // Every booking in the response must belong to the requesting user.
    for (const booking of res.body.data) {
      expect(booking.user_id).toBe(user.id);
    }
  });
});
