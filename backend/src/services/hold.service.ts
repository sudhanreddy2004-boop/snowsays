/**
 * hold.service.ts — Business logic for creating and managing seat holds.
 *
 * G1 — NO OVERSELLING:
 * Every hold creation wraps in a database transaction with SELECT FOR UPDATE
 * on the event row. This serializes all seat allocations for an event —
 * only one transaction can hold the event lock at a time.
 *
 * G2 — AUTOMATIC HOLD EXPIRATION:
 * Holds expire after HOLD_TTL_MINUTES (default 2 minutes).
 * Lazy expiration runs at the start of each allocation check.
 */

import { withTransaction } from '../config/database';
import { eventRepository } from '../repositories/event.repository';
import { holdRepository } from '../repositories/hold.repository';
import { availabilityService } from './availability.service';
import { ApiError } from '../utils/ApiError';

export const holdService = {
  /**
   * Creates a new seat hold.
   *
   * Exactly follows the G1 protocol:
   *   1. Begin transaction
   *   2. Lock event row (SELECT FOR UPDATE)
   *   3. Expire overdue holds for this event (lazy expiration)
   *   4. Calculate available seats
   *   5. Check if requested quantity is available
   *   6. Insert hold
   *   7. Commit
   */
  async createHold(data: {
    userId: string;
    eventId: string;
    quantity: number;
  }) {
    return withTransaction(async (client) => {
      // Step 2: Lock the event row. This is the key to no-overselling.
      // Any other transaction trying to allocate seats for this event
      // will block here until we commit or rollback.
      const event = await eventRepository.lockForUpdate(client, data.eventId);
      if (!event) {
        throw ApiError.notFound('Event not found.');
      }

      // Step 3: Expire any holds that have passed their TTL.
      // We do this BEFORE calculating availability so expired seats
      // are immediately released back into the pool.
      await holdRepository.expireOverdueForEvent(client, data.eventId);

      // Steps 4–5: Calculate availability and check if seats are available.
      const availability = await availabilityService.calculate(
        client,
        data.eventId,
        event.capacity
      );

      if (availability.available < data.quantity) {
        throw ApiError.conflict(
          `Not enough seats available. Requested: ${data.quantity}, Available: ${availability.available}.`
        );
      }

      // Step 6: Insert the hold.
      const hold = await holdRepository.create(client, {
        userId: data.userId,
        eventId: data.eventId,
        quantity: data.quantity,
      });

      // Step 7: Transaction commits automatically via withTransaction().
      return { hold, availability };
    });
  },

  /**
   * Returns all active holds for a user (for the "My Holds" page).
   */
  async getUserHolds(userId: string) {
    return holdRepository.findAllByUser(userId);
  },

  /**
   * Cancels a hold.
   *
   * G4: We verify that the hold belongs to the requesting user.
   * Uses an event lock to maintain consistency with availability calculation.
   */
  async cancelHold(holdId: string, userId: string) {
    return withTransaction(async (client) => {
      // Find and lock the hold row.
      const hold = await holdRepository.findByIdForUpdate(client, holdId);

      if (!hold) {
        throw ApiError.notFound('Hold not found.');
      }

      // G4: Ownership check — the hold must belong to this user.
      if (hold.user_id !== userId) {
        throw ApiError.forbidden('You do not have permission to cancel this hold.');
      }

      // Can only cancel ACTIVE holds.
      if (hold.status !== 'ACTIVE') {
        throw ApiError.conflict(`Cannot cancel a hold with status: ${hold.status}.`);
      }

      // Lock the event row for consistent inventory.
      const event = await eventRepository.lockForUpdate(client, hold.event_id);
      if (!event) throw ApiError.notFound('Event not found.');

      if (new Date(hold.expires_at) <= new Date()) {
        await holdRepository.updateStatus(client, holdId, 'EXPIRED');
        throw ApiError.conflict('Your hold has expired.');
      }

      // Update the hold status.
      const updated = await holdRepository.updateStatus(client, holdId, 'CANCELLED');
      return updated;
    });
  },
};
