import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, ShieldCheck, Ticket } from 'lucide-react';
import EventCard from '../components/events/EventCard';
import { eventService } from '../services/eventService';
import type { Event } from '../types';

export default function Home() {
  const [events, setEvents] = useState<Event[]>([]);
  useEffect(() => { eventService.getAll().then(setEvents).catch(() => setEvents([])); }, []);
  return (
    <>
      <section className="bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-blue-500/10 px-4 py-2 text-sm text-blue-200 border border-blue-400/20"><Ticket className="w-4 h-4" /> Real-time seat reservations</span>
            <h1 className="mt-6 text-4xl sm:text-6xl font-bold leading-tight">Discover Events. Reserve Your Spot.</h1>
            <p className="mt-6 text-lg text-blue-100 max-w-2xl">Browse workshops, concerts and journeys, hold seats securely, and confirm in minutes.</p>
            <Link to="/events" className="mt-8 inline-flex rounded-xl bg-white px-6 py-3 font-semibold text-blue-700 shadow-xl hover:bg-blue-50">Browse Events</Link>
          </div>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between mb-8"><div><p className="text-sm font-semibold text-blue-600">Featured</p><h2 className="text-3xl font-bold">Upcoming events</h2></div><Link to="/events" className="text-blue-600 font-semibold">View all</Link></div>
        {events.length ? <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">{events.slice(0, 6).map(event => <EventCard key={event.id} event={event} />)}</div> : <p className="rounded-2xl border bg-white p-8 text-slate-500">No events are available yet.</p>}
      </section>
      <section className="border-y bg-white"><div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid md:grid-cols-3 gap-8">
        {[['Choose an event', CalendarDays, 'Find an event and see live seat availability.'], ['Hold your seats', Ticket, 'Reserve seats for two minutes while you confirm.'], ['Book securely', ShieldCheck, 'Confirmation is protected against duplicate and concurrent requests.']].map(([title, Icon, text]) => <div key={String(title)} className="text-center"><div className="mx-auto w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><Icon className="w-6 h-6" /></div><h3 className="mt-4 font-bold">{String(title)}</h3><p className="mt-2 text-sm text-slate-500">{String(text)}</p></div>)}
      </div></section>
    </>
  );
}
