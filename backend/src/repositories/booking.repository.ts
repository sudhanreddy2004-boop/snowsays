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
  seat_numbers: string[] | null;
  status: 'CONFIRMED' | 'CANCELLED';
  created_at: Date;
  updated_at: Date;
  // Joined fields (optional, populated by some queries):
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
      seatNumbers?: string[] | null;
    }
  ): Promise<Booking> {
    const result = await client.query<Booking>(`
      INSERT INTO bookings (user_id, event_id, hold_id, quantity, seat_numbers)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `, [
      data.userId,
      data.eventId,
      data.holdId,
      data.quantity,
      data.seatNumbers && data.seatNumbers.length > 0 ? data.seatNumbers : null,
    ]);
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
   * Returns all bookings for a user with event / bus details joined.
   */
  async findByUser(userId: string): Promise<Booking[]> {
    const { rows } = await query<Booking>(`
      SELECT
        b.*,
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
      FROM bookings b
      JOIN events e ON e.id = b.event_id
      WHERE b.user_id = $1
      ORDER BY b.created_at DESC
    `, [userId]);
    return rows;
  },

  /**
   * Returns confirmed bookings with seat numbers for an event (used inside locked tx).
   */
  async findConfirmedSeatsForEvent(
    client: PoolClient,
    eventId: string
  ): Promise<Array<{ quantity: number; seat_numbers: string[] | null }>> {
    const result = await client.query<{
      quantity: number;
      seat_numbers: string[] | null;
    }>(`
      SELECT quantity, seat_numbers
      FROM bookings
      WHERE event_id = $1
        AND status = 'CONFIRMED'
    `, [eventId]);
    return result.rows;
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
