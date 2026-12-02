/**
 * Events.tsx — Browse & Search Buses / Trips with Origin → Destination filter.
 */

import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, MapPin, ArrowLeftRight } from 'lucide-react';
import EventGrid from '../components/events/EventGrid';
import ErrorMessage from '../components/common/ErrorMessage';
import { eventService } from '../services/eventService';
import type { Event } from '../types';

export default function Events() {
  const [searchParams] = useSearchParams();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [fromCity, setFromCity] = useState(searchParams.get('from') ?? '');
  const [toCity, setToCity] = useState(searchParams.get('to') ?? '');
  const [search, setSearch] = useState(searchParams.get('q') ?? '');
  const [filter, setFilter] = useState<'all' | 'available' | 'soldout'>('all');

  useEffect(() => {
    eventService
      .getAll()
      .then(setEvents)
      .catch(() => setError('Could not load buses and trips. Is the backend running?'))
      .finally(() => setLoading(false));
  }, []);

  const swapCities = () => {
    setFromCity(toCity);
    setToCity(fromCity);
  };

  const displayed = events.filter((event) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      event.name.toLowerCase().includes(q) ||
      event.location.toLowerCase().includes(q) ||
      (event.bus_type ?? '').toLowerCase().includes(q);

    const fromQ = fromCity.trim().toLowerCase();
    const toQ = toCity.trim().toLowerCase();

    const matchesFrom =
      !fromQ ||
      (event.origin_city ?? event.location).toLowerCase().includes(fromQ) ||
      event.name.toLowerCase().includes(fromQ);

    const matchesTo =
      !toQ ||
      (event.destination_city ?? event.location).toLowerCase().includes(toQ) ||
      event.name.toLowerCase().includes(toQ);

    const matchesFilter =
      filter === 'all'
        ? true
        : filter === 'available'
        ? event.available > 0
        : event.available === 0;

    return matchesSearch && matchesFrom && matchesTo && matchesFilter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900">Browse Buses &amp; Trips</h1>
        <p className="mt-1 text-slate-500 text-sm">
          Pick a route to view its live 2+2 coach seat map and reserve exact seats.
        </p>
      </div>

      {error && <div className="mb-6"><ErrorMessage message={error} /></div>}

      {/* Route + Filter Toolbar */}
      <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm mb-8 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* From */}
          <div className="md:col-span-3 relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />
            <input
              type="text"
              placeholder="From city (e.g. Bangalore)"
              value={fromCity}
              onChange={(e) => setFromCity(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          {/* Swap */}
          <div className="md:col-span-1 flex justify-center">
            <button
              type="button"
              onClick={swapCities}
              title="Swap cities"
              className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          </div>

          {/* To */}
          <div className="md:col-span-3 relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-500" />
            <input
              type="text"
              placeholder="To city (e.g. Mysore)"
              value={toCity}
              onChange={(e) => setToCity(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          {/* Keyword */}
          <div className="md:col-span-3 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Bus operator or AC type…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          {/* Availability */}
          <div className="md:col-span-2 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as typeof filter)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white"
            >
              <option value="all">All trips</option>
              <option value="available">Seats available</option>
              <option value="soldout">Sold out</option>
            </select>
          </div>
        </div>
      </div>

      {!loading && !error && (
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-slate-500">
            Showing <strong>{displayed.length}</strong> of {events.length} bus trip{events.length !== 1 ? 's' : ''}
          </p>
          {(fromCity || toCity || search || filter !== 'all') && (
            <button
              onClick={() => {
                setFromCity('');
                setToCity('');
                setSearch('');
                setFilter('all');
              }}
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>
      )}

      <EventGrid
        events={displayed}
        loading={loading}
        emptyMessage={
          fromCity || toCity || search || filter !== 'all'
            ? 'No buses match your route search.'
            : 'No buses or trips have been scheduled yet.'
        }
      />
    </div>
  );
}
