/**
 * availability.service.ts — Calculates available seats for an event.
 *
 * G5 — EXACT INVENTORY RECONCILIATION:
 *   available = capacity - active_holds - confirmed_bookings
 *
 * "Active hold" means: status = 'ACTIVE' AND expires_at > NOW()
 * "Confirmed booking" means: status = 'CONFIRMED'
 *
 * This calculation runs INSIDE a locked transaction to prevent races.
 * We never maintain a separate seat counter — we always calculate from source records.
 */

import { PoolClient } from 'pg';

export interface AvailabilityResult {
  capacity: number;
  active_holds: number;
  confirmed_bookings: number;
  available: number;
}

export const availabilityService = {
  /**
   * Calculates availability inside a transaction.
   * The event row must already be locked with SELECT FOR UPDATE before calling this.
   *
   * @param client  - The transaction client (with the event row already locked)
   * @param eventId - The event to calculate for
   * @param capacity - The event's capacity (from the locked event row)
   */
  async calculate(
    client: PoolClient,
    eventId: string,
    capacity: number
  ): Promise<AvailabilityResult> {
    // Count active hold seats (not expired).
    const holdResult = await client.query<{ total: string }>(`
      SELECT COALESCE(SUM(quantity), 0) AS total
      FROM holds
      WHERE event_id = $1
        AND status = 'ACTIVE'
        AND expires_at > NOW()
    `, [eventId]);

    // Count confirmed booking seats.
    const bookingResult = await client.query<{ total: string }>(`
      SELECT COALESCE(SUM(quantity), 0) AS total
      FROM bookings
      WHERE event_id = $1
        AND status = 'CONFIRMED'
    `, [eventId]);

    const active_holds = parseInt(holdResult.rows[0].total, 10);
    const confirmed_bookings = parseInt(bookingResult.rows[0].total, 10);
    const available = capacity - active_holds - confirmed_bookings;

    return {
      capacity,
      active_holds,
      confirmed_bookings,
      // available could theoretically go below 0 if data is inconsistent,
      // so we floor it at 0 for the response (though our locking prevents this).
      available: Math.max(0, available),
    };
  },

  /**
   * Calculates availability outside a transaction (for display purposes only).
   * NOT used for seat allocation decisions — only for the GET /availability endpoint.
   */
  async calculateReadOnly(eventId: string, capacity: number): Promise<AvailabilityResult> {
    const { pool } = await import('../config/database');

    const holdResult = await pool.query<{ total: string }>(`
      SELECT COALESCE(SUM(quantity), 0) AS total
      FROM holds
      WHERE event_id = $1
        AND status = 'ACTIVE'
        AND expires_at > NOW()
    `, [eventId]);

    const bookingResult = await pool.query<{ total: string }>(`
      SELECT COALESCE(SUM(quantity), 0) AS total
      FROM bookings
      WHERE event_id = $1
        AND status = 'CONFIRMED'
    `, [eventId]);

    const active_holds = parseInt(holdResult.rows[0].total, 10);
    const confirmed_bookings = parseInt(bookingResult.rows[0].total, 10);
    const available = capacity - active_holds - confirmed_bookings;

    return {
      capacity,
      active_holds,
      confirmed_bookings,
      available: Math.max(0, available),
    };
  },
};
