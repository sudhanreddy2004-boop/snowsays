/**
 * MyHolds.tsx — Active seat holds with circular 2-minute countdown timer,
 * exact seat-number chips, fare total, and idempotent booking confirmation.
 */

import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, CheckCircle, XCircle, Calendar, MapPin, Clock, Bus } from 'lucide-react';
import Loading from '../components/common/Loading';
import ErrorMessage from '../components/common/ErrorMessage';
import BookingStatus from '../components/booking/BookingStatus';
import { bookingService } from '../services/bookingService';
import { formatDate, getErrorMessage } from '../utils/formatters';
import { useCountdown } from '../hooks/useCountdown';
import type { Hold } from '../types';

function CircularTimer({ expiresAt }: { expiresAt: string }) {
  const { secondsLeft, formatted, isExpired } = useCountdown(expiresAt);
  const TOTAL = 120;
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, secondsLeft / TOTAL);
  const strokeDash = pct * circumference;

  const color = isExpired ? '#ef4444' : secondsLeft < 30 ? '#f97316' : '#3b82f6';

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-24 h-24">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 88 88">
          <circle cx="44" cy="44" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="6" />
          <circle
            cx="44" cy="44" r={radius}
            fill="none"
            stroke={color}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - strokeDash}
            style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.3s' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-xl font-black ${isExpired ? 'text-red-500' : secondsLeft < 30 ? 'text-orange-500' : 'text-blue-600'}`}>
            {isExpired ? '0:00' : formatted}
          </span>
          <span className="text-[9px] text-slate-400 font-medium mt-0.5">
            {isExpired ? 'EXPIRED' : 'REMAINING'}
          </span>
        </div>
      </div>
      {!isExpired && secondsLeft < 60 && (
        <p className="text-orange-500 text-xs font-bold animate-pulse">⚠ Act fast!</p>
      )}
    </div>
  );
}

function HoldRow({ hold, onRefresh }: { hold: Hold; onRefresh: () => void }) {
  const idempotencyKey = useRef(crypto.randomUUID());
  const { isExpired } = useCountdown(hold.expires_at);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  const unitFare = hold.price_inr ?? 499;
  const totalFare = unitFare * hold.quantity;

  const handleConfirm = async () => {
    setError('');
    setConfirmLoading(true);
    try {
      await bookingService.confirmBooking(hold.id, idempotencyKey.current);
      setConfirmed(true);
      setTimeout(onRefresh, 1200);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setConfirmLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Release these held seats back to the bus seat map?')) return;
    setError('');
    setCancelLoading(true);
    try {
      await bookingService.cancelHold(hold.id);
      onRefresh();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setCancelLoading(false);
    }
  };

  if (confirmed) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 flex items-center gap-3 text-emerald-700 animate-fade-in">
        <CheckCircle className="w-6 h-6 flex-shrink-0" />
        <p className="font-semibold">E-Ticket issued! Updating your holds…</p>
      </div>
    );
  }

  return (
    <div className={`bg-white border rounded-2xl shadow-sm overflow-hidden transition-all ${isExpired ? 'border-red-200 opacity-70' : 'border-slate-100'}`}>
      <div className={`h-1.5 ${isExpired ? 'bg-red-400' : 'bg-gradient-to-r from-blue-500 to-indigo-600'}`} />

      <div className="p-6">
        <div className="flex flex-col sm:flex-row gap-6">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <BookingStatus status={hold.status} />
              <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-full">
                ₹{totalFare} total
              </span>
              {hold.bus_type && (
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <Bus className="w-3.5 h-3.5 text-blue-500" /> {hold.bus_type}
                </span>
              )}
            </div>

            <h3 className="font-bold text-slate-800 text-xl mb-2">
              {hold.event_name ?? 'Bus Trip'}
            </h3>

            {/* Seat number chips */}
            {hold.seat_numbers && hold.seat_numbers.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 mb-3">
                <span className="text-xs font-semibold text-slate-500 mr-1">Seats locked:</span>
                {hold.seat_numbers.map((seat) => (
                  <span
                    key={seat}
                    className="text-xs font-black bg-blue-50 border border-blue-200 text-blue-700 px-2.5 py-0.5 rounded-lg"
                  >
                    {seat}
                  </span>
                ))}
              </div>
            )}

            <div className="space-y-1.5">
              {hold.event_date && (
                <div className="flex items-center gap-2 text-slate-500 text-sm">
                  <Calendar className="w-4 h-4 text-blue-400 flex-shrink-0" /> {formatDate(hold.event_date)}
                </div>
              )}
              {(hold.boarding_point || hold.location) && (
                <div className="flex items-center gap-2 text-slate-500 text-sm">
                  <MapPin className="w-4 h-4 text-blue-400 flex-shrink-0" />
                  {hold.boarding_point && hold.dropping_point
                    ? `${hold.boarding_point} → ${hold.dropping_point}`
                    : hold.location}
                </div>
              )}
              <div className="flex items-center gap-2 text-slate-500 text-sm">
                <Ticket className="w-4 h-4 text-blue-400 flex-shrink-0" />
                {hold.quantity} seat{hold.quantity !== 1 ? 's' : ''} reserved (₹{unitFare}/seat)
              </div>
              <div className="flex items-center gap-2 text-slate-400 text-xs mt-1">
                <Clock className="w-3.5 h-3.5" />
                Expires at {new Date(hold.expires_at).toLocaleTimeString()}
              </div>
            </div>

            {error && <div className="mt-3"><ErrorMessage message={error} /></div>}

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                onClick={handleConfirm}
                disabled={isExpired || confirmLoading || cancelLoading}
                className={`btn-primary ${isExpired ? 'opacity-40 cursor-not-allowed' : ''}`}
              >
                <CheckCircle className="w-4 h-4" />
                {confirmLoading ? 'Issuing E-Ticket…' : `Confirm & Issue Ticket (₹${totalFare})`}
              </button>
              <button
                onClick={handleCancel}
                disabled={cancelLoading || confirmLoading}
                className="btn-secondary text-red-500 border-red-100 hover:border-red-200 hover:bg-red-50"
              >
                <XCircle className="w-4 h-4" />
                {cancelLoading ? 'Releasing…' : 'Release Seats'}
              </button>
            </div>
          </div>

          <div className="flex-shrink-0 flex items-center justify-center sm:justify-end">
            <CircularTimer expiresAt={hold.expires_at} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MyHolds() {
  const [holds, setHolds] = useState<Hold[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHolds = () => {
    setError('');
    return bookingService.getMyHolds()
      .then(setHolds)
      .catch(() => setError('Could not load holds. Is the backend running?'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadHolds(); }, []);

  const activeHolds = holds.filter((h) => h.status === 'ACTIVE');

  if (loading) return <Loading message="Loading your held seats…" />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900">My Held Seats</h1>
          <p className="text-slate-500 mt-1 text-sm">
            {activeHolds.length > 0
              ? `${activeHolds.length} active hold${activeHolds.length > 1 ? 's' : ''} — confirm before the countdown expires!`
              : 'No seats currently on hold.'}
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/my-bookings" className="btn-secondary text-xs px-4 py-2">
            My Tickets
          </Link>
          <Link to="/events" className="btn-primary text-xs px-4 py-2">
            Browse Buses
          </Link>
        </div>
      </div>

      {error && <div className="mb-6"><ErrorMessage message={error} /></div>}

      {activeHolds.length > 0 ? (
        <div className="space-y-5">
          {activeHolds.map((hold) => (
            <HoldRow key={hold.id} hold={hold} onRefresh={loadHolds} />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-dashed border-slate-200 rounded-2xl p-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-4">
            <Ticket className="w-8 h-8 text-blue-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-700 mb-2">No active seat holds</h2>
          <p className="text-slate-400 text-sm mb-6 max-w-xs mx-auto">
            Browse bus routes, pick your seats on the coach map, and confirm them here within 2 minutes.
          </p>
          <Link to="/events" className="btn-primary">
            Browse Buses <Ticket className="w-4 h-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
