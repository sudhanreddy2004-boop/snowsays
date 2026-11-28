/**
 * event.service.ts — Business logic for event management.
 */

import { eventRepository } from '../repositories/event.repository';
import { availabilityService } from './availability.service';
import { ApiError } from '../utils/ApiError';
import { withTransaction } from '../config/database';
import { holdRepository } from '../repositories/hold.repository';

export const eventService = {
  /**
   * Creates a new event. Only ORGANIZER role can call this.
   * Role check is enforced by the route middleware, not here.
   */
  async create(data: {
    organizerId: string;
    name: string;
    description?: string;
    location: string;
    eventDate: string;
    capacity: number;
  }) {
    return eventRepository.create(data);
  },

  /**
   * Returns all events with their current availability.
   */
  async listAll() {
    const events = await eventRepository.findAll();

    // Attach availability to each event.
    const eventsWithAvailability = await Promise.all(
      events.map(async (event) => {
        const availability = await availabilityService.calculateReadOnly(
          event.id,
          event.capacity
        );
        return { ...event, ...availability };
      })
    );

    return eventsWithAvailability;
  },

  /**
   * Returns a single event with its availability.
   */
  async getById(id: string) {
    const event = await eventRepository.findById(id);
    if (!event) {
      throw ApiError.notFound('Event not found.');
    }

    const availability = await availabilityService.calculateReadOnly(
      event.id,
      event.capacity
    );

    return { ...event, ...availability };
  },

  /**
   * Returns the availability for a specific event.
   */
  async getAvailability(eventId: string) {
    return withTransaction(async (client) => {
      const event = await eventRepository.lockForUpdate(client, eventId);
      if (!event) throw ApiError.notFound('Event not found.');
      await holdRepository.expireOverdueForEvent(client, eventId);
      return availabilityService.calculate(client, event.id, event.capacity);
    });
  },

  /**
   * Returns all events for a specific organizer with booking statistics.
   */
  async getOrganizerEvents(organizerId: string) {
    const events = await eventRepository.findByOrganizer(organizerId);

    const eventsWithStats = await Promise.all(
      events.map(async (event) => {
        const availability = await availabilityService.calculateReadOnly(
          event.id,
          event.capacity
        );
        return { ...event, ...availability };
      })
    );

    return eventsWithStats;
  },
};
