/**
 * EventCard.tsx — Real-world bus & event trip card with route header,
 * fare badge, boarding/dropping summary, and live seat availability bar.
 */

import { Link } from 'react-router-dom';
import type { Event } from '../../types';
import { Calendar, MapPin, Users, ArrowRight, Clock, Bus } from 'lucide-react';
import { formatDate } from '../../utils/formatters';
import AvailabilityBadge from './AvailabilityBadge';

const GRADIENTS = [
  'from-blue-600 to-indigo-700',
  'from-violet-600 to-purple-700',
  'from-rose-500 to-pink-600',
  'from-amber-500 to-orange-600',
  'from-emerald-500 to-teal-600',
  'from-cyan-500 to-blue-600',
];

function hashString(s: string): number {
  let h = 0;
  for (const c of s) h = ((h << 5) - h + c.charCodeAt(0)) | 0;
  return Math.abs(h);
}

interface EventCardProps {
  event: Event;
}

export default function EventCard({ event }: EventCardProps) {
  const gradient = GRADIENTS[hashString(event.id) % GRADIENTS.length];
  const filledPct = Math.round(((event.capacity - event.available) / event.capacity) * 100);
  const isUrgent = event.available > 0 && event.available <= event.capacity * 0.15;
  const isSoldOut = event.available === 0;
  const fare = event.price_inr ?? 499;
  const isBus = !event.category || event.category === 'BUS';

  const daysUntil = Math.ceil(
    (new Date(event.event_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );

  return (
    <article className="group bg-white rounded-2xl overflow-hidden border border-slate-100 card-hover shadow-sm flex flex-col h-full">
      {/* ── Gradient header ── */}
      <div className={`bg-gradient-to-br ${gradient} px-6 pt-5 pb-7 relative overflow-hidden`}>
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        />

        {/* Top row: availability badge + fare */}
        <div className="relative flex items-start justify-between gap-2">
          <AvailabilityBadge available={event.available} capacity={event.capacity} />
          <div className="text-right">
            <span className="inline-block bg-white/20 backdrop-blur-sm text-white font-black text-sm px-3 py-1 rounded-full border border-white/25">
              ₹{fare}
            </span>
          </div>
        </div>

        {/* Route / Bus type pill */}
        {event.origin_city && event.destination_city && (
          <div className="relative mt-4 flex items-center gap-2 text-white/95 text-xs font-bold uppercase tracking-wider">
            <span>{event.origin_city}</span>
            <span className="flex-1 border-t border-dashed border-white/40 relative">
              <Bus className="w-3.5 h-3.5 text-white absolute left-1/2 -translate-x-1/2 -top-2" />
            </span>
            <span>{event.destination_city}</span>
          </div>
        )}

        {/* Title */}
        <h3 className="relative mt-2.5 text-white font-bold text-xl leading-tight line-clamp-2 group-hover:text-blue-100 transition-colors">
          {event.name}
        </h3>

        {event.bus_type && (
          <p className="relative mt-1.5 text-white/80 text-xs font-medium">
            {event.bus_type}
          </p>
        )}

        {/* Occupancy progress bar */}
        <div className="relative mt-3.5">
          <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                isSoldOut ? 'bg-red-400' : isUrgent ? 'bg-amber-400' : 'bg-white/80'
              }`}
              style={{ width: `${filledPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-white/70 text-xs mt-1.5 font-medium">
            <span>{filledPct}% booked</span>
            {daysUntil > 0 && (
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Departs in {daysUntil}d
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ── Card body ── */}
      <div className="p-6 flex flex-col flex-1">
        {event.description && (
          <p className="text-slate-500 text-sm leading-relaxed mb-4 line-clamp-2">
            {event.description}
          </p>
        )}

        <div className="space-y-2.5 flex-1">
          <div className="flex items-center gap-2.5 text-slate-600 text-sm">
            <Calendar className="w-4 h-4 text-blue-500 flex-shrink-0" />
            <span className="line-clamp-1">{formatDate(event.event_date)}</span>
          </div>

          <div className="flex items-center gap-2.5 text-slate-600 text-sm">
            <MapPin className="w-4 h-4 text-blue-500 flex-shrink-0" />
            <span className="line-clamp-1">
              {event.boarding_point && event.dropping_point
                ? `${event.boarding_point} → ${event.dropping_point}`
                : event.location}
            </span>
          </div>

          <div className="flex items-center gap-2.5 text-slate-600 text-sm">
            <Users className="w-4 h-4 text-blue-500 flex-shrink-0" />
            <span>
              <strong className={isSoldOut ? 'text-red-500' : isUrgent ? 'text-amber-600' : 'text-emerald-600'}>
                {event.available}
              </strong>
              {' '}/ {event.capacity} seats left
            </span>
          </div>
        </div>

        {/* CTA */}
        <Link
          to={`/events/${event.id}`}
          className={`mt-5 w-full flex items-center justify-center gap-2 font-semibold py-2.5 px-4 rounded-xl text-sm transition-all group/btn
            ${isSoldOut
              ? 'bg-slate-100 text-slate-400 cursor-default'
              : 'btn-primary'
            }`}
          onClick={isSoldOut ? (e) => e.preventDefault() : undefined}
        >
          {isSoldOut ? 'Bus Full' : isBus ? 'Select Seats' : 'View & Reserve'}
          {!isSoldOut && (
            <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-0.5 transition-transform" />
          )}
        </Link>
      </div>
    </article>
  );
}
