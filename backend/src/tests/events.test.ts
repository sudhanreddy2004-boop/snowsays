/**
 * events.test.ts — Tests for event creation, listing, and availability.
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
    [id, 'Event Test User', `test.events.${id}@example.com`, hash, role]
  );
  return { id, token: signToken({ userId: id, role }) };
}

describe('Events', () => {
  let organizerToken: string;
  let userToken: string;

  beforeAll(async () => {
    const organizer = await createUser('ORGANIZER');
    const user = await createUser('USER');
    organizerToken = organizer.token;
    userToken = user.token;
  });

  afterAll(async () => {
    await pool.query(`DELETE FROM events WHERE name LIKE 'Events Test%'`);
    await pool.query(`DELETE FROM users WHERE email LIKE 'test.events.%'`);
  });

  it('organizer can create an event', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({
        name: 'Events Test Concert',
        description: 'A test event',
        location: 'Test Hall, City',
        event_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        capacity: 100,
      });

    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe('Events Test Concert');
    expect(res.body.data.capacity).toBe(100);
  });

  it('regular user cannot create an event (403)', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        name: 'Events Test Unauthorized',
        location: 'Test Hall',
        event_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        capacity: 50,
      });

    expect(res.status).toBe(403);
  });

  it('unauthenticated user cannot create an event (401)', async () => {
    const res = await request(app).post('/api/events').send({
      name: 'Events Test Unauth',
      location: 'Test Hall',
      event_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      capacity: 50,
    });

    expect(res.status).toBe(401);
  });

  it('should list all events (public route)', async () => {
    const res = await request(app).get('/api/events');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    // Each event should include availability fields.
    if (res.body.data.length > 0) {
      expect(res.body.data[0].available).toBeDefined();
      expect(res.body.data[0].capacity).toBeDefined();
    }
  });

  it('should return 404 for a non-existent event', async () => {
    const res = await request(app).get(`/api/events/${uuid()}`);
    expect(res.status).toBe(404);
  });

  it('availability should accurately reflect holds and bookings (G5)', async () => {
    // Create an event with 5 seats.
    const createRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({
        name: 'Events Test Availability',
        location: 'Test Hall',
        event_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        capacity: 5,
      });
    const eventId = createRes.body.data.id as string;

    // Initial availability should be 5.
    let avail = await request(app).get(`/api/events/${eventId}/availability`);
    expect(avail.body.data.available).toBe(5);

    // Hold 2 seats.
    await request(app)
      .post('/api/holds')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ event_id: eventId, quantity: 2 });

    // Availability should now be 3.
    avail = await request(app).get(`/api/events/${eventId}/availability`);
    expect(avail.body.data.available).toBe(3);
    expect(avail.body.data.active_holds).toBe(2);
  });
});
