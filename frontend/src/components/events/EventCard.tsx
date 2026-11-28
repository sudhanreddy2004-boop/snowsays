import { Link } from 'react-router-dom';
import type { Event } from '../../types';
import { Calendar, MapPin, Users, ArrowRight } from 'lucide-react';
import { formatDate } from '../../utils/formatters';
import AvailabilityBadge from './AvailabilityBadge';

interface EventCardProps {
  event: Event;
}

export default function EventCard({ event }: EventCardProps) {
  const availabilityPercent = Math.round((event.available / event.capacity) * 100);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 hover:shadow-lg hover:border-blue-100 transition-all duration-300 overflow-hidden group">
      {/* Color banner based on availability */}
      <div
        className={`h-2 ${
          event.available === 0
            ? 'bg-red-500'
            : availabilityPercent < 25
            ? 'bg-orange-400'
            : 'bg-gradient-to-r from-blue-500 to-indigo-600'
        }`}
      />
      <div className="p-6">
        <div className="flex justify-between items-start mb-3">
          <AvailabilityBadge available={event.available} capacity={event.capacity} />
        </div>

        <h3 className="font-bold text-slate-800 text-lg mb-2 group-hover:text-blue-600 transition-colors line-clamp-2">
          {event.name}
        </h3>

        {event.description && (
          <p className="text-slate-500 text-sm mb-4 line-clamp-2">{event.description}</p>
        )}

        <div className="space-y-2 mb-5">
          <div className="flex items-center gap-2 text-slate-500 text-sm">
            <Calendar className="w-4 h-4 text-blue-400 flex-shrink-0" />
            <span>{formatDate(event.event_date)}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-500 text-sm">
            <MapPin className="w-4 h-4 text-blue-400 flex-shrink-0" />
            <span className="line-clamp-1">{event.location}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-500 text-sm">
            <Users className="w-4 h-4 text-blue-400 flex-shrink-0" />
            <span>{event.available} / {event.capacity} seats available</span>
          </div>
        </div>

        {/* Capacity bar */}
        <div className="mb-5">
          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                event.available === 0
                  ? 'bg-red-400'
                  : availabilityPercent < 25
                  ? 'bg-orange-400'
                  : 'bg-blue-500'
              }`}
              style={{ width: `${100 - availabilityPercent}%` }}
            />
          </div>
          <p className="text-xs text-slate-400 mt-1">{100 - availabilityPercent}% filled</p>
        </div>

        <Link
          to={`/events/${event.id}`}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-4 rounded-xl transition-colors text-sm group/btn"
          id={`view-event-${event.id}`}
        >
          View Details
          <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </div>
  );
}
