/**
 * busSeats.test.ts — Tests for real-world bus seat-number selection and
 * seat-level double-booking prevention under PostgreSQL locking.
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { v4 as uuid } from 'uuid';
import bcrypt from 'bcrypt';
import app from '../app';
import { pool } from '../config/database';
import { signToken } from '../utils/jwt';

async function createUser(role = 'USER'): Promise<{ id: string; token: string }> {
  const id = uuid();
  const hash = await bcrypt.hash('Password123!', 12);
  await pool.query(
    `INSERT INTO users (id, name, email, password_hash, role) VALUES ($1, $2, $3, $4, $5)`,
    [id, 'Bus Seat Test User', `test.busseats.${id}@example.com`, hash, role]
  );
  return { id, token: signToken({ userId: id, role }) };
}

describe('Bus Seat Map & Seat-Level Locking', () => {
  let organizerToken: string;
  let aliceToken: string;
  let bobToken: string;
  let busId: string;

  beforeAll(async () => {
    const org = await createUser('ORGANIZER');
    const alice = await createUser('USER');
    const bob = await createUser('USER');
    organizerToken = org.token;
    aliceToken = alice.token;
    bobToken = bob.token;

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({
        name: 'BusSeats Test Route',
        location: 'City A → City B',
        origin_city: 'City A',
        destination_city: 'City B',
        bus_type: 'Volvo AC (2+2)',
        price_inr: 650,
        event_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        capacity: 12,
      });
    busId = res.body.data.id;
  });

  afterAll(async () => {
    await pool.query(`DELETE FROM idempotency_keys WHERE user_id IN (SELECT id FROM users WHERE email LIKE 'test.busseats.%')`);
    await pool.query(`DELETE FROM bookings WHERE user_id IN (SELECT id FROM users WHERE email LIKE 'test.busseats.%')`);
    await pool.query(`DELETE FROM holds WHERE user_id IN (SELECT id FROM users WHERE email LIKE 'test.busseats.%')`);
    await pool.query(`DELETE FROM events WHERE name = 'BusSeats Test Route'`);
    await pool.query(`DELETE FROM users WHERE email LIKE 'test.busseats.%'`);
  });

  it('returns interactive seat layout with AVAILABLE statuses initially', async () => {
    const res = await request(app).get(`/api/events/${busId}/seats`);
    expect(res.status).toBe(200);
    expect(res.body.data.capacity).toBe(12);
    expect(res.body.data.seats).toHaveLength(12);
    expect(res.body.data.seats[0]).toMatchObject({
      label: '1A',
      row: 1,
      column: 'A',
      position: 'WINDOW',
      status: 'AVAILABLE',
    });
  });

  it('allows holding specific seat numbers and blocks another user from taking the same seat', async () => {
    // Alice holds 1A and 1B
    const holdRes = await request(app)
      .post('/api/holds')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ event_id: busId, quantity: 2, seat_numbers: ['1A', '1B'] });

    expect(holdRes.status).toBe(201);
    expect(holdRes.body.data.hold.seat_numbers).toEqual(['1A', '1B']);

    // Seat map shows MINE for Alice and HELD for Bob
    const aliceMap = await request(app)
      .get(`/api/events/${busId}/seats`)
      .set('Authorization', `Bearer ${aliceToken}`);
    expect(aliceMap.body.data.my_held_seats).toEqual(['1A', '1B']);

    const bobMap = await request(app)
      .get(`/api/events/${busId}/seats`)
      .set('Authorization', `Bearer ${bobToken}`);
    expect(bobMap.body.data.held_seats).toEqual(['1A', '1B']);

    // Bob tries to hold 1B -> 409 Conflict
    const conflictRes = await request(app)
      .post('/api/holds')
      .set('Authorization', `Bearer ${bobToken}`)
      .send({ event_id: busId, quantity: 1, seat_numbers: ['1B'] });
    expect(conflictRes.status).toBe(409);
    expect(conflictRes.body.error).toMatch(/1B/i);
  });

  it('transfers seat_numbers onto the confirmed booking and marks them BOOKED', async () => {
    const holdRes = await request(app)
      .post('/api/holds')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ event_id: busId, quantity: 2, seat_numbers: ['2A', '2B'] });
    const holdId = holdRes.body.data.hold.id as string;

    const confirmRes = await request(app)
      .post(`/api/holds/${holdId}/confirm`)
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ idempotency_key: uuid() });

    expect(confirmRes.status).toBe(201);
    expect(confirmRes.body.data.seat_numbers).toEqual(['2A', '2B']);

    const mapRes = await request(app).get(`/api/events/${busId}/seats`);
    expect(mapRes.body.data.booked_seats).toEqual(expect.arrayContaining(['2A', '2B']));
  });

  it('prevents concurrent race condition for the exact same seat (only 1 succeeds)', async () => {
    const [r1, r2] = await Promise.all([
      request(app)
        .post('/api/holds')
        .set('Authorization', `Bearer ${aliceToken}`)
        .send({ event_id: busId, quantity: 1, seat_numbers: ['3C'] }),
      request(app)
        .post('/api/holds')
        .set('Authorization', `Bearer ${bobToken}`)
        .send({ event_id: busId, quantity: 1, seat_numbers: ['3C'] }),
    ]);

    const statuses = [r1.status, r2.status].sort();
    expect(statuses).toEqual([201, 409]);
  });
});
