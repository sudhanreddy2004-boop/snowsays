/**
 * event.repository.ts — Database operations for the events table.
 */

import { PoolClient } from 'pg';
import { query } from '../config/database';

export interface Event {
  id: string;
  organizer_id: string;
  name: string;
  description: string | null;
  location: string;
  event_date: Date;
  capacity: number;
  category: string;
  origin_city: string | null;
  destination_city: string | null;
  bus_type: string | null;
  boarding_point: string | null;
  dropping_point: string | null;
  price_inr: number;
  created_at: Date;
  updated_at: Date;
}

export const eventRepository = {
  /**
   * Creates a new event / bus trip owned by the given organizer.
   */
  async create(data: {
    organizerId: string;
    name: string;
    description?: string;
    location: string;
    eventDate: string;
    capacity: number;
    category?: string;
    originCity?: string;
    destinationCity?: string;
    busType?: string;
    boardingPoint?: string;
    droppingPoint?: string;
    priceInr?: number;
  }): Promise<Event> {
    const { rows } = await query<Event>(`
      INSERT INTO events (
        organizer_id, name, description, location, event_date, capacity,
        category, origin_city, destination_city, bus_type, boarding_point, dropping_point, price_inr
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *
    `, [
      data.organizerId,
      data.name,
      data.description ?? null,
      data.location,
      data.eventDate,
      data.capacity,
      data.category ?? 'BUS',
      data.originCity ?? null,
      data.destinationCity ?? null,
      data.busType ?? null,
      data.boardingPoint ?? null,
      data.droppingPoint ?? null,
      data.priceInr ?? 499,
    ]);
    return rows[0];
  },

  /**
   * Returns all events ordered by date ascending.
   */
  async findAll(): Promise<Event[]> {
    const { rows } = await query<Event>(`
      SELECT * FROM events ORDER BY event_date ASC
    `);
    return rows;
  },

  /**
   * Finds a single event by ID.
   */
  async findById(id: string): Promise<Event | null> {
    const { rows } = await query<Event>(
      'SELECT * FROM events WHERE id = $1',
      [id]
    );
    return rows[0] ?? null;
  },

  /**
   * Finds all events created by a specific organizer.
   */
  async findByOrganizer(organizerId: string): Promise<Event[]> {
    const { rows } = await query<Event>(
      'SELECT * FROM events WHERE organizer_id = $1 ORDER BY event_date ASC',
      [organizerId]
    );
    return rows;
  },

  /**
   * Locks an event row for update within a transaction.
   * This is the core of G1 (no overselling): only one transaction
   * can hold this lock at a time, serializing all seat allocations.
   *
   * MUST be called inside withTransaction().
   */
  async lockForUpdate(client: PoolClient, eventId: string): Promise<Event | null> {
    const result = await client.query<Event>(
      'SELECT * FROM events WHERE id = $1 FOR UPDATE',
      [eventId]
    );
    return result.rows[0] ?? null;
  },
};
