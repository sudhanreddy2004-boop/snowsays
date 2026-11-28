/**
 * auth.test.ts — Tests for user registration and login.
 *
 * These are integration tests that run against a real PostgreSQL database.
 * Set TEST_DATABASE_URL in your environment to run these tests.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../app';
import { pool } from '../config/database';

// Helper to clean test data between tests.
async function cleanUsers(emailPattern: string) {
  await pool.query('DELETE FROM users WHERE email LIKE $1', [emailPattern]);
}

describe('Authentication', () => {
  beforeEach(async () => {
    await cleanUsers('test.auth.%');
  });

  afterAll(async () => {
    await cleanUsers('test.auth.%');
    await pool.end();
  });

  // ─── Registration ──────────────────────────────────────────────────────────

  it('should register a new user successfully', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test User',
      email: 'test.auth.user1@example.com',
      password: 'Password123!',
      confirmPassword: 'Password123!',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.email).toBe('test.auth.user1@example.com');
    // NEVER expose the password hash.
    expect(res.body.data.user.password_hash).toBeUndefined();
    // Public registration always creates USER role.
    expect(res.body.data.user.role).toBe('USER');
  });

  it('should reject registration with duplicate email', async () => {
    const payload = {
      name: 'Test User',
      email: 'test.auth.dup@example.com',
      password: 'Password123!',
      confirmPassword: 'Password123!',
    };
    await request(app).post('/api/auth/register').send(payload);
    const res = await request(app).post('/api/auth/register').send(payload);

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('should reject registration when passwords do not match', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test User',
      email: 'test.auth.mismatch@example.com',
      password: 'Password123!',
      confirmPassword: 'DifferentPass!',
    });

    expect(res.status).toBe(400);
  });

  it('should reject registration with a weak password (less than 8 chars)', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test User',
      email: 'test.auth.weak@example.com',
      password: 'abc',
      confirmPassword: 'abc',
    });

    expect(res.status).toBe(400);
  });

  // ─── Login ─────────────────────────────────────────────────────────────────

  it('should log in with correct credentials', async () => {
    // Register first.
    await request(app).post('/api/auth/register').send({
      name: 'Login Test User',
      email: 'test.auth.login@example.com',
      password: 'Password123!',
      confirmPassword: 'Password123!',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'test.auth.login@example.com',
      password: 'Password123!',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
  });

  it('should reject login with wrong password', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Login Test User',
      email: 'test.auth.badpass@example.com',
      password: 'Password123!',
      confirmPassword: 'Password123!',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'test.auth.badpass@example.com',
      password: 'WrongPassword!',
    });

    expect(res.status).toBe(401);
  });

  it('should reject login with unknown email', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'nobody.test.auth@example.com',
      password: 'Password123!',
    });

    expect(res.status).toBe(401);
  });

  it('should return user profile for authenticated user', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Profile Test',
      email: 'test.auth.profile@example.com',
      password: 'Password123!',
      confirmPassword: 'Password123!',
    });

    const token = reg.body.data.token;

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe('test.auth.profile@example.com');
  });

  it('should reject /me without a token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});
