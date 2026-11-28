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
  created_at: Date;
  updated_at: Date;
}

export const eventRepository = {
  /**
   * Creates a new event owned by the given organizer.
   */
  async create(data: {
    organizerId: string;
    name: string;
    description?: string;
    location: string;
    eventDate: string;
    capacity: number;
  }): Promise<Event> {
    const { rows } = await query<Event>(`
      INSERT INTO events (organizer_id, name, description, location, event_date, capacity)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `, [
      data.organizerId,
      data.name,
      data.description ?? null,
      data.location,
      data.eventDate,
      data.capacity,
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
