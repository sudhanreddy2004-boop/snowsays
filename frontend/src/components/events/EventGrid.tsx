/**
 * EventGrid.tsx — Responsive grid layout for event cards.
 *
 * Accepts a list of events and renders them in a 1/2/3 column grid.
 * Also handles loading and empty-state messaging.
 */

import type { Event } from '../../types';
import EventCard from './EventCard';
import Loading from '../common/Loading';

interface EventGridProps {
  events: Event[];
  loading?: boolean;
  emptyMessage?: string;
}

export default function EventGrid({
  events,
  loading = false,
  emptyMessage = 'No events are available right now.',
}: EventGridProps) {
  if (loading) return <Loading message="Loading events..." />;

  if (events.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center">
        <p className="text-slate-400 text-lg">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {events.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
}
