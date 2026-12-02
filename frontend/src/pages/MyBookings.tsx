/**
 * MyBookings.tsx — Real-world Bus E-Ticket / Boarding Pass Cards
 * displaying PNR code, Route, Boarding/Dropping, Seat Numbers, Fare, and QR stub.
 */

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Calendar, MapPin, Ticket, CheckCircle2, XCircle, QrCode, Bus } from 'lucide-react';
import Loading from '../components/common/Loading';
import ErrorMessage from '../components/common/ErrorMessage';
import { bookingService } from '../services/bookingService';
import { formatDate, getErrorMessage } from '../utils/formatters';
import type { Booking } from '../types';

function TicketCard({
  booking,
  onCancel,
}: {
  booking: Booking;
  onCancel?: (id: string) => Promise<void>;
}) {
  const [cancelling, setCancelling] = useState(false);
  const isConfirmed = booking.status === 'CONFIRMED';
  const totalFare = (booking.price_inr ?? 499) * booking.quantity;
  const pnr = `PNR-${booking.id.slice(0, 8).toUpperCase()}`;

  const handleCancel = async () => {
    if (!onCancel) return;
    if (!window.confirm('Cancel this E-Ticket? Your seat(s) will immediately become available on the bus.')) return;
    setCancelling(true);
    try { await onCancel(booking.id); }
    finally { setCancelling(false); }
  };

  return (
    <div className={`relative bg-white rounded-2xl overflow-hidden shadow-sm border transition-all card-hover ${
      isConfirmed ? 'border-emerald-200' : 'border-slate-100 opacity-60'
    }`}>
      <div className={`h-1.5 ${isConfirmed ? 'bg-gradient-to-r from-emerald-400 to-teal-500' : 'bg-slate-200'}`} />

      <div className="flex flex-col sm:flex-row">
        {/* Main ticket body */}
        <div className="flex-1 p-6">
          <div className="flex items-center gap-2 flex-wrap mb-3">
            {isConfirmed ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" /> Confirmed E-Ticket
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-slate-100 text-slate-500 px-3 py-1 rounded-full">
                <XCircle className="w-3.5 h-3.5" /> Cancelled
              </span>
            )}
            <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-full">
              ₹{totalFare} Paid
            </span>
            <span className="text-xs text-slate-400">
              Booked {new Date(booking.created_at).toLocaleDateString()}
            </span>
          </div>

          <h3 className="font-black text-slate-800 text-xl mb-1">
            {booking.event_name ?? 'Bus Trip'}
          </h3>

          {booking.bus_type && (
            <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5 mb-3">
              <Bus className="w-3.5 h-3.5 text-emerald-600" /> {booking.bus_type}
            </p>
          )}

          {/* Exact seat numbers */}
          {booking.seat_numbers && booking.seat_numbers.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 mb-4">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-1">
                Seat(s):
              </span>
              {booking.seat_numbers.map((seat) => (
                <span
                  key={seat}
                  className={`text-xs font-black px-2.5 py-1 rounded-lg border ${
                    isConfirmed
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-slate-50 border-slate-200 text-slate-500'
                  }`}
                >
                  {seat}
                </span>
              ))}
            </div>
          )}

          <div className="space-y-2">
            {booking.event_date && (
              <div className="flex items-center gap-2 text-slate-600 text-sm">
                <Calendar className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                <span>Departure: {formatDate(booking.event_date)}</span>
              </div>
            )}
            {(booking.boarding_point || booking.location) && (
              <div className="flex items-center gap-2 text-slate-600 text-sm">
                <MapPin className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                <span>
                  {booking.boarding_point && booking.dropping_point
                    ? `${booking.boarding_point} → ${booking.dropping_point}`
                    : booking.location}
                </span>
              </div>
            )}
            <div className="flex items-center gap-2 text-slate-600 text-sm">
              <Ticket className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              <span>
                <strong>{booking.quantity}</strong> passenger seat{booking.quantity !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Perforated Boarding Pass Stub */}
        <div className="sm:w-44 flex-shrink-0 relative bg-slate-50/60">
          <div className="hidden sm:block absolute left-0 top-6 bottom-6 border-l-2 border-dashed border-slate-200" />
          <div className="hidden sm:block absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-50 border border-slate-200" />

          <div className="sm:pl-6 p-6 flex flex-col items-center justify-center gap-2.5 h-full border-t sm:border-t-0 border-dashed border-slate-200">
            <div className="w-16 h-16 bg-white border border-slate-200 rounded-xl flex items-center justify-center shadow-xs">
              <QrCode className="w-10 h-10 text-slate-700" />
            </div>
            <p className="text-[11px] text-slate-500 text-center font-mono font-bold leading-tight">
              {pnr}
            </p>

            {isConfirmed && onCancel && (
              <button
                onClick={handleCancel}
                disabled={cancelling}
                className="text-xs text-red-500 hover:text-red-700 font-semibold mt-1 transition-colors"
              >
                {cancelling ? 'Cancelling…' : 'Cancel Ticket'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MyBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBookings = () => {
    setError('');
    return bookingService.getMyBookings()
      .then(setBookings)
      .catch(() => setError('Could not load your tickets.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadBookings(); }, []);

  const handleCancel = async (id: string) => {
    try { await bookingService.cancelBooking(id); loadBookings(); }
    catch (err) { setError(getErrorMessage(err)); }
  };

  if (loading) return <Loading message="Loading your E-Tickets…" />;

  const confirmed = bookings.filter((b) => b.status === 'CONFIRMED');
  const cancelled = bookings.filter((b) => b.status === 'CANCELLED');

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900">My Bus Tickets</h1>
          <p className="text-slate-500 mt-1 text-sm">
            {confirmed.length} active ticket{confirmed.length !== 1 ? 's' : ''} · {cancelled.length} cancelled
          </p>
        </div>
        <Link to="/events" className="btn-secondary text-xs px-4 py-2">Book another bus →</Link>
      </div>

      {error && <div className="mb-6"><ErrorMessage message={error} /></div>}

      {bookings.length === 0 && !error && (
        <div className="bg-white border border-dashed border-slate-200 rounded-2xl p-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-8 h-8 text-emerald-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-700 mb-2">No tickets yet</h2>
          <p className="text-slate-400 text-sm mb-6 max-w-xs mx-auto">
            Browse buses → Pick seats on the coach map → Confirm to get your E-Ticket here.
          </p>
          <Link to="/events" className="btn-primary">Browse Buses</Link>
        </div>
      )}

      {confirmed.length > 0 && (
        <section className="mb-8">
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">
            Confirmed E-Tickets
          </h2>
          <div className="space-y-5">
            {confirmed.map((b) => (
              <TicketCard key={b.id} booking={b} onCancel={handleCancel} />
            ))}
          </div>
        </section>
      )}

      {cancelled.length > 0 && (
        <section>
          <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">
            Cancelled Tickets
          </h2>
          <div className="space-y-4">
            {cancelled.map((b) => <TicketCard key={b.id} booking={b} />)}
          </div>
        </section>
      )}
    </div>
  );
}
