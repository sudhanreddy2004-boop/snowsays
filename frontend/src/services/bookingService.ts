import api from './api';
import type { ApiResponse, Hold, Booking } from '../types';

export const bookingService = {
  // ── Holds ────────────────────────────────────────────────────────────────

  async createHold(
    eventId: string,
    quantity: number,
    seatNumbers?: string[]
  ): Promise<{ hold: Hold }> {
    const res = await api.post<ApiResponse<{ hold: Hold }>>('/api/holds', {
      event_id: eventId,
      quantity,
      ...(seatNumbers && seatNumbers.length > 0 ? { seat_numbers: seatNumbers } : {}),
    });
    return res.data.data;
  },

  async getMyHolds(): Promise<Hold[]> {
    const res = await api.get<ApiResponse<Hold[]>>('/api/holds/my');
    return res.data.data;
  },

  async cancelHold(holdId: string): Promise<Hold> {
    const res = await api.post<ApiResponse<Hold>>(`/api/holds/${holdId}/cancel`);
    return res.data.data;
  },

  /**
   * Confirms a hold into a booking.
   *
   * IMPORTANT: The idempotencyKey must be generated once per confirmation attempt
   * and reused on retries — never generate a new key on retry.
   */
  async confirmBooking(holdId: string, idempotencyKey: string): Promise<Booking> {
    const res = await api.post<ApiResponse<Booking>>(`/api/holds/${holdId}/confirm`, {
      idempotency_key: idempotencyKey,
    });
    return res.data.data;
  },

  // ── Bookings ─────────────────────────────────────────────────────────────

  async getMyBookings(): Promise<Booking[]> {
    const res = await api.get<ApiResponse<Booking[]>>('/api/bookings/my');
    return res.data.data;
  },

  async cancelBooking(bookingId: string): Promise<Booking> {
    const res = await api.post<ApiResponse<Booking>>(`/api/bookings/${bookingId}/cancel`);
    return res.data.data;
  },
};
