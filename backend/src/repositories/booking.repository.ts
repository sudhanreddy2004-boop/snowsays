/**
 * booking.repository.ts — Database operations for the bookings table.
 */

import { PoolClient } from 'pg';
import { query } from '../config/database';

export interface Booking {
  id: string;
  user_id: string;
  event_id: string;
  hold_id: string;
  quantity: number;
  status: 'CONFIRMED' | 'CANCELLED';
  created_at: Date;
  updated_at: Date;
  // Joined fields (optional, populated by some queries):
  event_name?: string;
  event_date?: Date;
  location?: string;
}

export const bookingRepository = {
  /**
   * Creates a confirmed booking inside a transaction.
   * This must run atomically with the idempotency key insert and hold status update.
   */
  async create(
    client: PoolClient,
    data: {
      userId: string;
      eventId: string;
      holdId: string;
      quantity: number;
    }
  ): Promise<Booking> {
    const result = await client.query<Booking>(`
      INSERT INTO bookings (user_id, event_id, hold_id, quantity)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `, [data.userId, data.eventId, data.holdId, data.quantity]);
    return result.rows[0];
  },

  /**
   * Finds a booking by ID.
   * Returns null if not found, so we can return 404.
   */
  async findById(id: string): Promise<Booking | null> {
    const { rows } = await query<Booking>(
      'SELECT * FROM bookings WHERE id = $1',
      [id]
    );
    return rows[0] ?? null;
  },

  /**
   * Finds the existing booking for a given hold.
   * Used in idempotency checks.
   */
  async findByHoldId(holdId: string): Promise<Booking | null> {
    const { rows } = await query<Booking>(
      'SELECT * FROM bookings WHERE hold_id = $1',
      [holdId]
    );
    return rows[0] ?? null;
  },

  /**
   * Returns all bookings for a user with event details joined.
   */
  async findByUser(userId: string): Promise<Booking[]> {
    const { rows } = await query<Booking>(`
      SELECT b.*, e.name AS event_name, e.event_date, e.location
      FROM bookings b
      JOIN events e ON e.id = b.event_id
      WHERE b.user_id = $1
      ORDER BY b.created_at DESC
    `, [userId]);
    return rows;
  },

  /**
   * Sums all CONFIRMED booking quantities for an event.
   * Used in the availability calculation (G5).
   * Must run inside the locked transaction.
   */
  async sumConfirmedQuantity(client: PoolClient, eventId: string): Promise<number> {
    const result = await client.query<{ total: string }>(`
      SELECT COALESCE(SUM(quantity), 0) AS total
      FROM bookings
      WHERE event_id = $1
        AND status = 'CONFIRMED'
    `, [eventId]);
    return parseInt(result.rows[0].total, 10);
  },

  /**
   * Cancels a booking by ID.
   * Returns null if not found.
   */
  async cancel(client: PoolClient, bookingId: string): Promise<Booking | null> {
    const result = await client.query<Booking>(`
      UPDATE bookings SET status = 'CANCELLED' WHERE id = $1 RETURNING *
    `, [bookingId]);
    return result.rows[0] ?? null;
  },
};
