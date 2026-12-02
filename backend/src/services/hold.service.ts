/**
 * hold.service.ts — Business logic for creating and managing seat holds.
 *
 * G1 — NO OVERSELLING:
 * Every hold creation wraps in a database transaction with SELECT FOR UPDATE
 * on the event row. This serializes all seat allocations for an event —
 * only one transaction can hold the event lock at a time.
 *
 * Seat-Level Locking:
 * When specific seat_numbers (e.g. ['1A', '1B']) are requested from the
 * interactive bus seat map, we verify none of those exact seats are held
 * or booked inside the locked transaction.
 *
 * G2 — AUTOMATIC HOLD EXPIRATION:
 * Holds expire after HOLD_TTL_MINUTES (default 2 minutes).
 * Lazy expiration runs at the start of each allocation check.
 */

import { withTransaction } from '../config/database';
import { eventRepository } from '../repositories/event.repository';
import { holdRepository } from '../repositories/hold.repository';
import { bookingRepository } from '../repositories/booking.repository';
import { availabilityService } from './availability.service';
import { ApiError } from '../utils/ApiError';
import { generateSeatLabels } from '../utils/seatMap';

export const holdService = {
  /**
   * Creates a new seat hold.
   *
   * Exactly follows the G1 protocol:
   *   1. Begin transaction
   *   2. Lock event row (SELECT FOR UPDATE)
   *   3. Expire overdue holds for this event (lazy expiration)
   *   4. Calculate available seats
   *   5. Check if requested quantity & specific seat_numbers are available
   *   6. Insert hold with seat_numbers
   *   7. Commit
   */
  async createHold(data: {
    userId: string;
    eventId: string;
    quantity: number;
    seatNumbers?: string[];
  }) {
    return withTransaction(async (client) => {
      // Step 2: Lock the event row. This is the key to no-overselling.
      const event = await eventRepository.lockForUpdate(client, data.eventId);
      if (!event) {
        throw ApiError.notFound('Event or bus trip not found.');
      }

      // Step 3: Expire any holds that have passed their TTL before checking seats.
      await holdRepository.expireOverdueForEvent(client, data.eventId);

      // Step 4: Calculate availability and check total capacity.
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

      // Step 5: Seat-level validation & locking.
      const validLabels = generateSeatLabels(event.capacity);
      const validSet = new Set(validLabels);

      const activeHolds = await holdRepository.findActiveSeatsForEvent(client, data.eventId);
      const confirmedBookings = await bookingRepository.findConfirmedSeatsForEvent(client, data.eventId);

      const takenSeats = new Set<string>();
      for (const h of activeHolds) {
        for (const s of h.seat_numbers ?? []) takenSeats.add(s);
      }
      for (const b of confirmedBookings) {
        for (const s of b.seat_numbers ?? []) takenSeats.add(s);
      }

      let assignedSeats: string[] | null = null;

      if (data.seatNumbers && data.seatNumbers.length > 0) {
        const normalized = data.seatNumbers.map((s) => s.trim().toUpperCase());

        // Validate every requested seat belongs to this bus/event capacity.
        const invalidSeats = normalized.filter((s) => !validSet.has(s));
        if (invalidSeats.length > 0) {
          throw ApiError.badRequest(
            `Invalid seat number(s): ${invalidSeats.join(', ')}.`
          );
        }

        // Check for concurrent or existing double-booking of the exact same seat.
        const conflicts = normalized.filter((s) => takenSeats.has(s));
        if (conflicts.length > 0) {
          throw ApiError.conflict(
            `Seat(s) ${conflicts.join(', ')} are already held or booked. Please choose other seats.`
          );
        }

        assignedSeats = normalized;
      } else {
        // Auto-assign next available seat labels when caller omits seat_numbers.
        const freeLabels = validLabels.filter((label) => !takenSeats.has(label));
        if (freeLabels.length >= data.quantity) {
          assignedSeats = freeLabels.slice(0, data.quantity);
        }
      }

      // Step 6: Insert the hold.
      const hold = await holdRepository.create(client, {
        userId: data.userId,
        eventId: data.eventId,
        quantity: data.quantity,
        seatNumbers: assignedSeats,
      });

      const updatedAvailability = await availabilityService.calculate(
        client,
        data.eventId,
        event.capacity
      );

      // Step 7: Transaction commits automatically via withTransaction().
      return { hold, availability: updatedAvailability };
    });
  },

  /**
   * Returns all holds for a user (for the "My Holds" page).
   */
  async getUserHolds(userId: string) {
    return holdRepository.findAllByUser(userId);
  },

  /**
   * Cancels a hold.
   *
   * G4: We verify that the hold belongs to the requesting user.
   */
  async cancelHold(holdId: string, userId: string) {
    return withTransaction(async (client) => {
      const hold = await holdRepository.findByIdForUpdate(client, holdId);

      if (!hold) {
        throw ApiError.notFound('Hold not found.');
      }

      if (hold.user_id !== userId) {
        throw ApiError.forbidden('You do not have permission to cancel this hold.');
      }

      if (hold.status !== 'ACTIVE') {
        throw ApiError.conflict(`Cannot cancel a hold with status: ${hold.status}.`);
      }

      const event = await eventRepository.lockForUpdate(client, hold.event_id);
      if (!event) throw ApiError.notFound('Event not found.');

      if (new Date(hold.expires_at) <= new Date()) {
        await holdRepository.updateStatus(client, holdId, 'EXPIRED');
        throw ApiError.conflict('Your hold has expired.');
      }

      return holdRepository.updateStatus(client, holdId, 'CANCELLED');
    });
  },
};
