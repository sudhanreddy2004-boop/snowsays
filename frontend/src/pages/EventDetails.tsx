/**
 * EventDetails.tsx — Real-world Bus / Event Seat Booking Page.
 *
 * Features:
 *   - Route / Trip Header with Boarding & Dropping points, Bus Type & Fare
 *   - Interactive 2+2 Coach Seat Map backed by PostgreSQL seat-level locking
 *   - Live 10-second polling (auto-clears any selected seat grabbed by another user)
 *   - Sticky Booking Checkout Card with selected seat chips & total fare breakdown
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  Calendar, MapPin, Users, ArrowLeft, Info,
  CheckCircle, Ticket, Clock, TrendingUp, Bus, X, Shield,
} from 'lucide-react';
import Loading from '../components/common/Loading';
import ErrorMessage from '../components/common/ErrorMessage';
import AvailabilityBadge from '../components/events/AvailabilityBadge';
import SeatSelector from '../components/booking/SeatSelector';
import { eventService } from '../services/eventService';
import { bookingService } from '../services/bookingService';
import { useAuth } from '../hooks/useAuth';
import { formatDate, getErrorMessage } from '../utils/formatters';
import type { Event, SeatMapData } from '../types';

const GRADIENTS = [
  'from-blue-700 via-indigo-700 to-purple-800',
  'from-violet-700 via-purple-700 to-pink-800',
  'from-rose-600 via-pink-700 to-red-800',
  'from-amber-600 via-orange-600 to-red-700',
  'from-emerald-600 via-teal-700 to-cyan-800',
  'from-cyan-600 via-blue-700 to-indigo-800',
];

function hashString(s: string): number {
  let h = 0;
  for (const c of s) h = ((h << 5) - h + c.charCodeAt(0)) | 0;
  return Math.abs(h);
}

export default function EventDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [event, setEvent] = useState<Event | null>(null);
  const [seatMap, setSeatMap] = useState<SeatMapData | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [holdLoading, setHoldLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const loadData = useCallback(async () => {
    if (!id) return;
    try {
      const [ev, map] = await Promise.all([
        eventService.getById(id),
        eventService.getSeatMap(id),
      ]);
      setEvent(ev);
      setSeatMap(map);

      // Remove any seat from current selection if another user just held/booked it.
      const unavailableSet = new Set(
        map.seats.filter((s) => s.status !== 'AVAILABLE').map((s) => s.label)
      );
      setSelectedSeats((prev) => prev.filter((label) => !unavailableSet.has(label)));
    } catch {
      setError('Trip or event not found.');
    }
  }, [id]);

  useEffect(() => {
    loadData().finally(() => setLoading(false));
    pollRef.current = setInterval(loadData, 10_000);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [loadData]);

  const toggleSeat = (label: string) => {
    setError('');
    setSelectedSeats((prev) => {
      if (prev.includes(label)) {
        return prev.filter((s) => s !== label);
      }
      if (prev.length >= 6) return prev;
      return [...prev, label];
    });
  };

  const handleHold = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!id || selectedSeats.length === 0) return;

    setError('');
    setSuccess('');
    setHoldLoading(true);
    try {
      await bookingService.createHold(id, selectedSeats.length, selectedSeats);
      setSuccess(
        `Seat${selectedSeats.length > 1 ? 's' : ''} ${selectedSeats.join(', ')} locked for 2 minutes! Redirecting to My Holds…`
      );
      setTimeout(() => navigate('/my-holds'), 1400);
    } catch (err) {
      setError(getErrorMessage(err));
      // Immediately refresh seat map so the user sees which seat changed status.
      await loadData();
    } finally {
      setHoldLoading(false);
    }
  };

  if (loading) return <Loading message="Loading bus layout & live seats…" />;
  if (!event || !seatMap) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <ErrorMessage message={error || 'Trip not found.'} />
        <button
          onClick={() => navigate(-1)}
          className="mt-4 flex items-center gap-1.5 text-blue-600 text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
      </div>
    );
  }

  const gradient = GRADIENTS[hashString(event.id) % GRADIENTS.length];
  const isSoldOut = seatMap.available === 0;
  const pricePerSeat = event.price_inr ?? seatMap.price_inr ?? 499;
  const totalFare = selectedSeats.length * pricePerSeat;
  const confirmedPct = (seatMap.confirmed_bookings / seatMap.capacity) * 100;
  const holdPct = (seatMap.active_holds / seatMap.capacity) * 100;
  const availPct = (seatMap.available / seatMap.capacity) * 100;

  return (
    <div>
      {/* ── Full-width gradient header ───────────────────────────────── */}
      <div className={`bg-gradient-to-br ${gradient} relative overflow-hidden`}>
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-16">
          <button
            onClick={() => navigate('/events')}
            className="flex items-center gap-1.5 text-white/70 hover:text-white text-sm mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to all buses &amp; trips
          </button>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <AvailabilityBadge available={seatMap.available} capacity={seatMap.capacity} />
                {event.bus_type && (
                  <span className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-sm border border-white/25 text-white text-xs font-semibold px-3 py-1 rounded-full">
                    <Bus className="w-3.5 h-3.5" /> {event.bus_type}
                  </span>
                )}
              </div>

              <h1 className="mt-4 text-3xl sm:text-5xl font-black text-white leading-tight">
                {event.name}
              </h1>

              {event.description && (
                <p className="mt-3 text-white/75 text-base sm:text-lg leading-relaxed max-w-2xl">
                  {event.description}
                </p>
              )}

              <div className="mt-5 flex flex-wrap gap-5">
                <span className="flex items-center gap-2 text-white/85 text-sm">
                  <Calendar className="w-4 h-4 text-blue-300" /> {formatDate(event.event_date)}
                </span>
                <span className="flex items-center gap-2 text-white/85 text-sm">
                  <MapPin className="w-4 h-4 text-blue-300" /> {event.location}
                </span>
                <span className="flex items-center gap-2 text-white/85 text-sm">
                  <Users className="w-4 h-4 text-blue-300" /> {seatMap.capacity} coach seats
                </span>
              </div>
            </div>

            {/* Fare badge */}
            <div className="bg-white/15 backdrop-blur-md border border-white/25 rounded-2xl px-6 py-4 text-white flex-shrink-0">
              <p className="text-xs text-white/75 font-medium uppercase tracking-wider">Fare per seat</p>
              <p className="text-3xl font-black mt-0.5">₹{pricePerSeat}</p>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 48L1440 48L1440 20Q1080 48 720 20Q360 -8 0 20L0 48Z" fill="#f8fafc" />
          </svg>
        </div>
      </div>

      {/* ── Main Content: Seat Map + Booking Panel ─────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid lg:grid-cols-12 gap-8">

          {/* Left 7 cols: Interactive Bus Seat Map + Route Info */}
          <div className="lg:col-span-7 space-y-6">

            {/* Interactive Coach Seat Map */}
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between gap-2 mb-5">
                <div>
                  <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
                    <Bus className="w-5 h-5 text-blue-600" /> Choose Your Seats
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Click any green seat to select. Locked seats refresh every 10 seconds.
                  </p>
                </div>
                <span className="text-xs text-slate-400 flex items-center gap-1.5 flex-shrink-0">
                  <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse inline-block" />
                  Live Map
                </span>
              </div>

              {seatMap.my_held_seats.length > 0 && (
                <div className="mb-5 bg-indigo-50 border border-indigo-200 rounded-xl p-3.5 flex items-center justify-between gap-3 text-sm text-indigo-800">
                  <span>
                    You currently have an active hold on seat(s):{' '}
                    <strong>{seatMap.my_held_seats.join(', ')}</strong>
                  </span>
                  <Link
                    to="/my-holds"
                    className="font-bold text-indigo-600 hover:underline whitespace-nowrap text-xs"
                  >
                    Confirm Hold →
                  </Link>
                </div>
              )}

              <SeatSelector
                seats={seatMap.seats}
                selectedSeats={selectedSeats}
                onToggleSeat={toggleSeat}
                onClearSelection={() => setSelectedSeats([])}
                priceInr={pricePerSeat}
              />
            </div>

            {/* Boarding & Dropping + Live Inventory */}
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-5">
                <TrendingUp className="w-5 h-5 text-blue-500" />
                <h2 className="font-bold text-slate-800">Route Points &amp; Live Occupancy</h2>
              </div>

              {(event.boarding_point || event.dropping_point) && (
                <div className="grid sm:grid-cols-2 gap-4 mb-6">
                  <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
                    <p className="text-xs text-emerald-700 font-bold uppercase tracking-wider mb-1">
                      Boarding Point
                    </p>
                    <p className="text-slate-800 font-semibold text-sm">
                      {event.boarding_point || event.location}
                    </p>
                  </div>
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                    <p className="text-xs text-blue-700 font-bold uppercase tracking-wider mb-1">
                      Dropping Point
                    </p>
                    <p className="text-slate-800 font-semibold text-sm">
                      {event.dropping_point || event.location}
                    </p>
                  </div>
                </div>
              )}

              {/* Stacked inventory bar */}
              <div className="h-5 rounded-full overflow-hidden flex gap-0.5 mb-4 bg-slate-100">
                {confirmedPct > 0 && (
                  <div
                    className="h-full bg-emerald-500 flex items-center justify-center text-white text-[10px] font-bold transition-all duration-700"
                    style={{ width: `${confirmedPct}%` }}
                  >
                    {confirmedPct > 10 && `${Math.round(confirmedPct)}%`}
                  </div>
                )}
                {holdPct > 0 && (
                  <div
                    className="h-full bg-amber-400 flex items-center justify-center text-white text-[10px] font-bold transition-all duration-700"
                    style={{ width: `${holdPct}%` }}
                  >
                    {holdPct > 10 && `${Math.round(holdPct)}%`}
                  </div>
                )}
                {availPct > 0 && (
                  <div
                    className="h-full bg-blue-100 flex items-center justify-center text-blue-600 text-[10px] font-bold transition-all duration-700"
                    style={{ width: `${availPct}%` }}
                  >
                    {availPct > 10 && `${Math.round(availPct)}%`}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-black text-slate-800">{seatMap.confirmed_bookings}</p>
                  <p className="text-xs text-slate-400 font-medium">Booked</p>
                </div>
                <div>
                  <p className="text-2xl font-black text-amber-500">{seatMap.active_holds}</p>
                  <p className="text-xs text-slate-400 font-medium">On Hold</p>
                </div>
                <div>
                  <p className="text-2xl font-black text-emerald-600">{seatMap.available}</p>
                  <p className="text-xs text-slate-400 font-medium">Available</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right 5 cols: Sticky Fare & Checkout Summary */}
          <aside className="lg:col-span-5 lg:sticky lg:top-20 h-fit space-y-5">
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-lg">
              <div className="flex items-center gap-2.5 mb-5 pb-4 border-b border-slate-100">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center">
                  <Ticket className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-800">Boarding &amp; Fare Summary</h2>
                  <p className="text-xs text-slate-400">
                    {event.origin_city && event.destination_city
                      ? `${event.origin_city} → ${event.destination_city}`
                      : event.location}
                  </p>
                </div>
              </div>

              {error && <div className="mb-4"><ErrorMessage message={error} /></div>}
              {success && (
                <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl p-3.5 text-sm flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>{success}</span>
                </div>
              )}

              {/* Selected Seat Chips */}
              <div className="mb-5">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Selected Seats ({selectedSeats.length})
                </p>

                {selectedSeats.length === 0 ? (
                  <div className="bg-slate-50 border border-dashed border-slate-200 rounded-xl p-4 text-center text-sm text-slate-400">
                    Click seat(s) on the bus map on the left to select them.
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {selectedSeats.map((label) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => toggleSeat(label)}
                        className="inline-flex items-center gap-1.5 bg-blue-50 border border-blue-200 text-blue-700 font-bold text-sm px-3 py-1.5 rounded-xl hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition-colors"
                        title="Click to remove"
                      >
                        Seat {label}
                        <X className="w-3.5 h-3.5" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Price Breakdown */}
              <div className="bg-slate-50 rounded-xl p-4 mb-5 space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Base Fare ({selectedSeats.length} × ₹{pricePerSeat})</span>
                  <span className="font-semibold">₹{totalFare}</span>
                </div>
                <div className="flex justify-between text-slate-500 text-xs">
                  <span>Reservation Lock Fee</span>
                  <span className="text-emerald-600 font-semibold">FREE</span>
                </div>
                <div className="border-t border-slate-200 pt-2 flex justify-between text-base font-black text-slate-900">
                  <span>Total Payable</span>
                  <span>₹{totalFare}</span>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={handleHold}
                disabled={isSoldOut || holdLoading || (isAuthenticated && selectedSeats.length === 0)}
                className={`w-full font-semibold py-3.5 rounded-xl text-sm transition-all ${
                  isSoldOut || (isAuthenticated && selectedSeats.length === 0)
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'btn-primary'
                }`}
              >
                {holdLoading
                  ? 'Locking seats in PostgreSQL…'
                  : isSoldOut
                  ? 'Bus Sold Out'
                  : !isAuthenticated
                  ? 'Sign in to Book Selected Seats'
                  : selectedSeats.length === 0
                  ? 'Select at least 1 seat'
                  : `Hold ${selectedSeats.length} Seat${selectedSeats.length > 1 ? 's' : ''} (₹${totalFare}) →`}
              </button>

              {!isAuthenticated && !isSoldOut && (
                <Link to="/login" className="mt-3 block text-center text-xs text-blue-600 hover:underline">
                  Sign in or create a free passenger account →
                </Link>
              )}

              <div className="mt-4 flex items-start gap-2 text-xs text-slate-400 bg-slate-50 rounded-xl p-3">
                <Info className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-slate-400" />
                <p>
                  Once you hold seats, they are locked exclusively for <strong className="text-slate-600">2 minutes</strong> using PostgreSQL row locking. Confirm your E-Ticket in{' '}
                  <Link to="/my-holds" className="text-blue-500 hover:underline">My Holds</Link>.
                </p>
              </div>
            </div>

            {/* Guarantees mini strip */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white border border-slate-100 rounded-xl p-3.5 flex items-center gap-2.5">
                <Shield className="w-4 h-4 text-blue-600 flex-shrink-0" />
                <span className="text-xs text-slate-600 font-medium">Zero double-booking</span>
              </div>
              <div className="bg-white border border-slate-100 rounded-xl p-3.5 flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span className="text-xs text-slate-600 font-medium">Instant E-Ticket</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
