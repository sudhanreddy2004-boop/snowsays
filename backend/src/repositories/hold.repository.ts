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
  seat_numbers: string[] | null;
  status: 'ACTIVE' | 'CONFIRMED' | 'CANCELLED' | 'EXPIRED';
  expires_at: Date;
  created_at: Date;
  updated_at: Date;
  // Joined fields:
  event_name?: string;
  event_date?: Date;
  location?: string;
  origin_city?: string | null;
  destination_city?: string | null;
  bus_type?: string | null;
  boarding_point?: string | null;
  dropping_point?: string | null;
  price_inr?: number;
  category?: string;
}

export const holdRepository = {
  /**
   * Creates a new hold inside a transaction.
   * expires_at is set to NOW() + hold TTL minutes.
   */
  async create(
    client: PoolClient,
    data: {
      userId: string;
      eventId: string;
      quantity: number;
      seatNumbers?: string[] | null;
    }
  ): Promise<Hold> {
    const result = await client.query<Hold>(`
      INSERT INTO holds (user_id, event_id, quantity, seat_numbers, expires_at)
      VALUES ($1, $2, $3, $4, NOW() + INTERVAL '1 minute' * $5)
      RETURNING *
    `, [
      data.userId,
      data.eventId,
      data.quantity,
      data.seatNumbers && data.seatNumbers.length > 0 ? data.seatNumbers : null,
      config.holdTtlMinutes,
    ]);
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
      SELECT
        h.*,
        e.name AS event_name,
        e.event_date,
        e.location,
        e.origin_city,
        e.destination_city,
        e.bus_type,
        e.boarding_point,
        e.dropping_point,
        e.price_inr,
        e.category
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
      SELECT
        h.*,
        e.name AS event_name,
        e.event_date,
        e.location,
        e.origin_city,
        e.destination_city,
        e.bus_type,
        e.boarding_point,
        e.dropping_point,
        e.price_inr,
        e.category
      FROM holds h
      JOIN events e ON e.id = h.event_id
      WHERE h.user_id = $1
      ORDER BY h.created_at DESC
    `, [userId]);
    return rows;
  },

  /**
   * Returns active holds with seat numbers for an event (used inside locked tx).
   */
  async findActiveSeatsForEvent(
    client: PoolClient,
    eventId: string
  ): Promise<Array<{ user_id: string; quantity: number; seat_numbers: string[] | null }>> {
    const result = await client.query<{
      user_id: string;
      quantity: number;
      seat_numbers: string[] | null;
    }>(`
      SELECT user_id, quantity, seat_numbers
      FROM holds
      WHERE event_id = $1
        AND status = 'ACTIVE'
        AND expires_at > NOW()
    `, [eventId]);
    return result.rows;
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
