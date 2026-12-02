import { withTransaction } from '../config/database';
import { eventRepository } from '../repositories/event.repository';
import { holdRepository } from '../repositories/hold.repository';
import { bookingRepository, Booking as BookingRecord } from '../repositories/booking.repository';
import { hashRequestBody } from '../utils/idempotency';
import { ApiError } from '../utils/ApiError';

export const bookingService = {
  async confirmBooking(data: {
    holdId: string;
    userId: string;
    idempotencyKey: string;
    requestBody: Record<string, unknown>;
  }) {
    const requestHash = hashRequestBody(data.requestBody);

    return withTransaction(async (client) => {
      const hold = await holdRepository.findByIdForUpdate(client, data.holdId);
      if (!hold) throw ApiError.notFound('Hold not found.');
      if (hold.user_id !== data.userId) {
        throw ApiError.forbidden('You do not have permission to confirm this hold.');
      }
      const event = await eventRepository.lockForUpdate(client, hold.event_id);
      if (!event) throw ApiError.notFound('Event not found.');

      if (new Date(hold.expires_at) <= new Date()) {
        await holdRepository.updateStatus(client, hold.id, 'EXPIRED');
        throw ApiError.conflict('Your hold has expired. Please create a new hold.');
      }

      const existingResult = await client.query<{
        request_hash: string;
        booking_id: string | null;
      }>(
        'SELECT request_hash, booking_id FROM idempotency_keys WHERE user_id = $1 AND idempotency_key = $2',
        [data.userId, data.idempotencyKey]
      );

      if (existingResult.rows.length > 0) {
        const existing = existingResult.rows[0];
        if (existing.request_hash !== requestHash) {
          throw ApiError.conflict('This idempotency key was used with a different request.');
        }
        if (existing.booking_id) {
          const booking = await bookingRepository.findById(existing.booking_id);
          if (booking) return { booking, idempotent: true };
        }
      }

      if (hold.status !== 'ACTIVE') {
        throw ApiError.conflict(`Cannot confirm a hold with status: ${hold.status}.`);
      }

      const existingBooking = await bookingRepository.findByHoldId(hold.id);
      if (existingBooking) return { booking: existingBooking, idempotent: true };

      const booking = await bookingRepository.create(client, {
        userId: data.userId,
        eventId: hold.event_id,
        holdId: hold.id,
        quantity: hold.quantity,
        seatNumbers: hold.seat_numbers ?? null,
      });

      await holdRepository.updateStatus(client, hold.id, 'CONFIRMED');

      await client.query(
        `INSERT INTO idempotency_keys (user_id, idempotency_key, request_hash, booking_id)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (user_id, idempotency_key) DO NOTHING`,
        [data.userId, data.idempotencyKey, requestHash, booking.id]
      );

      const keyResult = await client.query<{ request_hash: string; booking_id: string }>(
        'SELECT request_hash, booking_id FROM idempotency_keys WHERE user_id = $1 AND idempotency_key = $2',
        [data.userId, data.idempotencyKey]
      );
      const recorded = keyResult.rows[0];
      const recordedBookingId = recorded?.booking_id;

      if (recorded && recorded.request_hash !== requestHash) {
        throw ApiError.conflict('This idempotency key was used with a different request.');
      }

      if (recordedBookingId && recordedBookingId !== booking.id) {
        throw ApiError.conflict('This idempotency key was used with a different request.');
      }

      return { booking, idempotent: false };
    });
  },

  async getUserBookings(userId: string) {
    return bookingRepository.findByUser(userId);
  },

  async cancelBooking(bookingId: string, userId: string) {
    return withTransaction(async (client) => {
      const result = await client.query<BookingRecord>(
        'SELECT * FROM bookings WHERE id = $1 FOR UPDATE',
        [bookingId]
      );
      const booking = result.rows[0];
      if (!booking || booking.user_id !== userId) {
        throw ApiError.notFound('Booking not found.');
      }
      if (booking.status !== 'CONFIRMED') {
        throw ApiError.conflict(`Cannot cancel a booking with status: ${booking.status}.`);
      }

      await eventRepository.lockForUpdate(client, booking.event_id);
      return bookingRepository.cancel(client, bookingId);
    });
  },
};
