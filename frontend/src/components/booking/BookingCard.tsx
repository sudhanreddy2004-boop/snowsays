/**
 * BookingCard.tsx — Displays a single confirmed or cancelled booking.
 *
 * Shows the event name, quantity, date, booking status badge,
 * and a cancel button for CONFIRMED bookings.
 */

import { Calendar, MapPin, Ticket, XCircle } from 'lucide-react';
import type { Booking } from '../../types';
import { formatDate } from '../../utils/formatters';
import BookingStatus from './BookingStatus';

interface BookingCardProps {
  booking: Booking;
  onCancel?: (bookingId: string) => Promise<void>;
}

export default function BookingCard({ booking, onCancel }: BookingCardProps) {
  const handleCancel = async () => {
    if (!onCancel) return;
    if (!window.confirm('Cancel this booking? Your seats will be released.')) return;
    await onCancel(booking.id);
  };

  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        {/* Left: event info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <BookingStatus status={booking.status} />
          </div>

          <h3 className="font-bold text-slate-800 text-lg mt-2 line-clamp-1">
            {booking.event_name ?? 'Event'}
          </h3>

          <div className="mt-3 space-y-1.5 text-sm text-slate-500">
            {booking.event_date && (
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-400 flex-shrink-0" />
                <span>{formatDate(booking.event_date)}</span>
              </div>
            )}
            {booking.location && (
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-400 flex-shrink-0" />
                <span>{booking.location}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Ticket className="w-4 h-4 text-blue-400 flex-shrink-0" />
              <span>
                {booking.quantity} seat{booking.quantity !== 1 ? 's' : ''} booked
              </span>
            </div>
          </div>

          <p className="mt-3 text-xs text-slate-400 font-mono">
            Booking ID: {booking.id}
          </p>
        </div>

        {/* Right: cancel action */}
        {booking.status === 'CONFIRMED' && onCancel && (
          <button
            onClick={handleCancel}
            className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-700 border border-red-100 hover:border-red-200 hover:bg-red-50 px-4 py-2 rounded-xl transition-colors flex-shrink-0"
          >
            <XCircle className="w-4 h-4" />
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
