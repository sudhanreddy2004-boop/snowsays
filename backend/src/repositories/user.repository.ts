/**
 * user.repository.ts — All database operations for the users table.
 *
 * Repositories are the ONLY place that talks directly to the database
 * for a given entity. Services use repositories; controllers use services.
 */

import { query } from '../config/database';

export interface User {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: 'USER' | 'ORGANIZER';
  created_at: Date;
  updated_at: Date;
}

// The public-safe version — never includes password_hash.
export type SafeUser = Omit<User, 'password_hash'>;

export const userRepository = {
  /**
   * Creates a new user and returns the safe user object (no password hash).
   */
  async create(data: {
    name: string;
    email: string;
    passwordHash: string;
    role?: 'USER' | 'ORGANIZER';
  }): Promise<SafeUser> {
    const { rows } = await query<SafeUser>(`
      INSERT INTO users (name, email, password_hash, role)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, email, role, created_at, updated_at
    `, [data.name, data.email, data.passwordHash, data.role ?? 'USER']);
    return rows[0];
  },

  /**
   * Finds a user by email. Used during login.
   * Returns the FULL user including password_hash for verification.
   */
  async findByEmail(email: string): Promise<User | null> {
    const { rows } = await query<User>(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return rows[0] ?? null;
  },

  /**
   * Finds a user by ID. Used to load the authenticated user's profile.
   * Returns safe user (no password hash).
   */
  async findById(id: string): Promise<SafeUser | null> {
    const { rows } = await query<SafeUser>(
      'SELECT id, name, email, role, created_at, updated_at FROM users WHERE id = $1',
      [id]
    );
    return rows[0] ?? null;
  },
};
