/**
 * authorization.test.ts — Tests that G4 (ownership security) is enforced.
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { v4 as uuid } from 'uuid';
import app from '../app';
import { pool } from '../config/database';
import { signToken } from '../utils/jwt';
import bcrypt from 'bcrypt';

async function createUser(role = 'USER'): Promise<{ id: string; token: string }> {
  const id = uuid();
  const hash = await bcrypt.hash('Password123!', 12);
  await pool.query(
    `INSERT INTO users (id, name, email, password_hash, role) VALUES ($1, $2, $3, $4, $5)`,
    [id, 'Auth Test User', `test.authz.${id}@example.com`, hash, role]
  );
  return { id, token: signToken({ userId: id, role }) };
}

describe('Authorization (G4)', () => {
  let user1: { id: string; token: string };
  let user2: { id: string; token: string };
  let eventId: string;

  beforeAll(async () => {
    const organizer = await createUser('ORGANIZER');
    user1 = await createUser('USER');
    user2 = await createUser('USER');

    const { rows } = await pool.query(
      `INSERT INTO events (organizer_id, name, location, event_date, capacity)
       VALUES ($1, 'AuthZ Test Event', 'Test City', NOW() + INTERVAL '7 days', 20) RETURNING id`,
      [organizer.id]
    );
    eventId = rows[0].id as string;
  });

  afterAll(async () => {
    await pool.query(`DELETE FROM idempotency_keys WHERE user_id IN (SELECT id FROM users WHERE email LIKE 'test.authz.%')`);
    await pool.query(`DELETE FROM bookings WHERE user_id IN (SELECT id FROM users WHERE email LIKE 'test.authz.%')`);
    await pool.query(`DELETE FROM holds WHERE user_id IN (SELECT id FROM users WHERE email LIKE 'test.authz.%')`);
    await pool.query(`DELETE FROM events WHERE name = 'AuthZ Test Event'`);
    await pool.query(`DELETE FROM users WHERE email LIKE 'test.authz.%'`);
  });

  it('user2 cannot confirm user1\'s hold', async () => {
    // User1 creates a hold.
    const holdRes = await request(app)
      .post('/api/holds')
      .set('Authorization', `Bearer ${user1.token}`)
      .send({ event_id: eventId, quantity: 1 });
    const holdId = holdRes.body.data.hold.id as string;

    // User2 tries to confirm it.
    const res = await request(app)
      .post(`/api/holds/${holdId}/confirm`)
      .set('Authorization', `Bearer ${user2.token}`)
      .send({ idempotency_key: uuid() });

    expect(res.status).toBe(403);
  });

  it('user2 cannot cancel user1\'s hold', async () => {
    const holdRes = await request(app)
      .post('/api/holds')
      .set('Authorization', `Bearer ${user1.token}`)
      .send({ event_id: eventId, quantity: 1 });
    const holdId = holdRes.body.data.hold.id as string;

    const res = await request(app)
      .post(`/api/holds/${holdId}/cancel`)
      .set('Authorization', `Bearer ${user2.token}`);

    expect(res.status).toBe(403);
  });

  it('user cannot access bookings without a token (401)', async () => {
    const res = await request(app).get('/api/bookings/my');
    expect(res.status).toBe(401);
  });

  it('user2 cannot see user1\'s private booking records', async () => {
    // User1 creates and confirms a booking.
    const holdRes = await request(app)
      .post('/api/holds')
      .set('Authorization', `Bearer ${user1.token}`)
      .send({ event_id: eventId, quantity: 1 });
    const holdId = holdRes.body.data.hold.id as string;

    const confirmRes = await request(app)
      .post(`/api/holds/${holdId}/confirm`)
      .set('Authorization', `Bearer ${user1.token}`)
      .send({ idempotency_key: uuid() });
    const bookingId = confirmRes.body.data.id as string;

    // User2's /bookings/my should NOT contain user1's booking.
    const user2Bookings = await request(app)
      .get('/api/bookings/my')
      .set('Authorization', `Bearer ${user2.token}`);

    const bookingIds = (user2Bookings.body.data as Array<{ id: string }>).map(b => b.id);
    expect(bookingIds).not.toContain(bookingId);
  });

  it('regular USER cannot create an event (G4 — organizer role)', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${user1.token}`)
      .send({
        name: 'Unauthorized Event',
        location: 'Test',
        event_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        capacity: 10,
      });

    expect(res.status).toBe(403);
  });
});
