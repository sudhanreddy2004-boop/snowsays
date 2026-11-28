/**
 * hold.repository.ts — Database operations for the holds table.
 *
 * All seat-allocation operations MUST run inside a transaction with
 * the event row locked via SELECT FOR UPDATE (see event.repository.ts).
 */

import { PoolClient } from 'pg';
import { query } from '../config/database';
import { config } from '../config/env';

export interface Hold {
  id: string;
  user_id: string;
  event_id: string;
  quantity: number;
  status: 'ACTIVE' | 'CONFIRMED' | 'CANCELLED' | 'EXPIRED';
  expires_at: Date;
  created_at: Date;
  updated_at: Date;
}

export const holdRepository = {
  /**
   * Creates a new hold inside a transaction.
   * expires_at is set to NOW() + hold TTL minutes.
   */
  async create(
    client: PoolClient,
    data: { userId: string; eventId: string; quantity: number }
  ): Promise<Hold> {
    const result = await client.query<Hold>(`
      INSERT INTO holds (user_id, event_id, quantity, expires_at)
      VALUES ($1, $2, $3, NOW() + INTERVAL '1 minute' * $4)
      RETURNING *
    `, [data.userId, data.eventId, data.quantity, config.holdTtlMinutes]);
    return result.rows[0];
  },

  /**
   * Finds a hold by ID.
   */
  async findById(id: string): Promise<Hold | null> {
    const { rows } = await query<Hold>(
      'SELECT * FROM holds WHERE id = $1',
      [id]
    );
    return rows[0] ?? null;
  },

  /**
   * Finds a hold by ID inside a transaction (with potential row lock).
   */
  async findByIdForUpdate(client: PoolClient, id: string): Promise<Hold | null> {
    const result = await client.query<Hold>(
      'SELECT * FROM holds WHERE id = $1 FOR UPDATE',
      [id]
    );
    return result.rows[0] ?? null;
  },

  /**
   * Returns all ACTIVE (non-expired) holds for a user.
   */
  async findActiveByUser(userId: string): Promise<Hold[]> {
    const { rows } = await query<Hold>(`
      SELECT h.*, e.name as event_name, e.event_date, e.location
      FROM holds h
      JOIN events e ON e.id = h.event_id
      WHERE h.user_id = $1
        AND h.status = 'ACTIVE'
        AND h.expires_at > NOW()
      ORDER BY h.created_at DESC
    `, [userId]);
    return rows;
  },

  /**
   * Returns ALL holds for a user (for the "My Holds" history page).
   */
  async findAllByUser(userId: string): Promise<Hold[]> {
    const { rows } = await query<Hold>(`
      SELECT h.*, e.name as event_name, e.event_date, e.location
      FROM holds h
      JOIN events e ON e.id = h.event_id
      WHERE h.user_id = $1
      ORDER BY h.created_at DESC
    `, [userId]);
    return rows;
  },

  /**
   * Counts the total seats held by ACTIVE, non-expired holds for an event.
   * Used in the availability calculation (G5).
   * Must run inside the locked transaction.
   */
  async sumActiveQuantity(client: PoolClient, eventId: string): Promise<number> {
    const result = await client.query<{ total: string }>(`
      SELECT COALESCE(SUM(quantity), 0) AS total
      FROM holds
      WHERE event_id = $1
        AND status = 'ACTIVE'
        AND expires_at > NOW()
    `, [eventId]);
    return parseInt(result.rows[0].total, 10);
  },

  /**
   * Expires all overdue holds for an event inside the current transaction.
   * This is "lazy expiration" — we clean up before calculating availability.
   */
  async expireOverdueForEvent(client: PoolClient, eventId: string): Promise<void> {
    await client.query(`
      UPDATE holds
      SET status = 'EXPIRED'
      WHERE event_id = $1
        AND status = 'ACTIVE'
        AND expires_at <= NOW()
    `, [eventId]);
  },

  /**
   * Updates a hold's status (used for confirm, cancel, expire).
   */
  async updateStatus(
    client: PoolClient,
    holdId: string,
    status: Hold['status']
  ): Promise<Hold | null> {
    const result = await client.query<Hold>(`
      UPDATE holds SET status = $1 WHERE id = $2 RETURNING *
    `, [status, holdId]);
    return result.rows[0] ?? null;
  },

  /**
   * Background expiry job: expires all globally overdue active holds.
   * Runs periodically (every 30 seconds) outside of a transaction.
   */
  async expireAllOverdue(): Promise<number> {
    const { rowCount } = await query(`
      UPDATE holds
      SET status = 'EXPIRED'
      WHERE status = 'ACTIVE'
        AND expires_at <= NOW()
    `);
    return rowCount ?? 0;
  },
};
