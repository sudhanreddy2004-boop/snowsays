/**
 * OrganizerDashboard.tsx — Professional organizer control panel.
 * Shows rich inventory stats, visual bars, and an event management table.
 */

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, PlusCircle, Users, TrendingUp, BarChart3, Ticket } from 'lucide-react';
import DashboardSidebar from '../components/dashboard/DashboardSidebar';
import Loading from '../components/common/Loading';
import ErrorMessage from '../components/common/ErrorMessage';
import AvailabilityBadge from '../components/events/AvailabilityBadge';
import { eventService } from '../services/eventService';
import { formatDateShort } from '../utils/formatters';
import type { Event } from '../types';

function MiniBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${color} transition-all duration-700`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs text-slate-500 w-7 text-right font-medium">{pct}%</span>
    </div>
  );
}

export default function OrganizerDashboard() {
  const [events, setEvents]   = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    eventService.getOrganizerEvents()
      .then(setEvents)
      .catch(() => setError('Could not load your events.'))
      .finally(() => setLoading(false));
  }, []);

  const totalSeats     = events.reduce((s, e) => s + e.capacity, 0);
  const bookedSeats    = events.reduce((s, e) => s + e.confirmed_bookings, 0);
  const heldSeats      = events.reduce((s, e) => s + e.active_holds, 0);
  const availableSeats = events.reduce((s, e) => s + e.available, 0);
  const fillRate       = totalSeats > 0 ? Math.round((bookedSeats / totalSeats) * 100) : 0;

  if (loading) return <Loading message="Loading your events…" />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="relative bg-gradient-to-br from-indigo-700 via-purple-700 to-violet-800 rounded-3xl p-8 mb-10 overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
        <div className="relative flex items-center justify-between gap-6">
          <div>
            <p className="text-indigo-200 text-sm font-medium mb-1">Fleet Operator Console</p>
            <h1 className="text-3xl font-black text-white">Your Bus Fleet Dashboard</h1>
            <p className="text-indigo-200 mt-2 text-sm">
              {events.length} bus route{events.length !== 1 ? 's' : ''} · {bookedSeats} confirmed seats · {fillRate}% average occupancy
            </p>
          </div>
          <Link to="/create-event"
            className="flex-shrink-0 bg-white/20 hover:bg-white/30 border border-white/30 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-all flex items-center gap-2">
            <PlusCircle className="w-4 h-4" /> Add Bus Route
          </Link>
        </div>
      </div>

      <div className="flex gap-8">
        <DashboardSidebar />

        <div className="flex-1 min-w-0">
          {error && <div className="mb-6"><ErrorMessage message={error} /></div>}

          {/* Summary stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            {[
              { label: 'Active Routes', value: events.length, icon: <Calendar className="w-5 h-5" />, gradient: 'from-blue-500 to-indigo-600' },
              { label: 'Total Seats',  value: totalSeats,    icon: <Users className="w-5 h-5" />,    gradient: 'from-purple-500 to-violet-600' },
              { label: 'Booked',       value: bookedSeats,   icon: <BarChart3 className="w-5 h-5" />, gradient: 'from-emerald-500 to-teal-600' },
              { label: 'Available',    value: availableSeats, icon: <Ticket className="w-5 h-5" />,   gradient: availableSeats === 0 ? 'from-red-500 to-rose-600' : 'from-amber-500 to-orange-600' },
            ].map(({ label, value, icon, gradient }) => (
              <div key={label} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white mb-3 shadow-sm`}>
                  {icon}
                </div>
                <p className="text-xs text-slate-500 font-medium">{label}</p>
                <p className="text-3xl font-black text-slate-800 mt-0.5">{value}</p>
              </div>
            ))}
          </div>

          {/* Overall fill rate */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm mb-6">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-4 h-4 text-blue-500" />
              <h2 className="font-bold text-slate-800">Overall Inventory</h2>
            </div>
            <div className="h-5 bg-slate-100 rounded-full overflow-hidden flex gap-0.5 mb-3">
              {bookedSeats > 0 && (
                <div className="h-full bg-emerald-500 flex items-center justify-center text-white text-xs font-bold transition-all duration-700"
                  style={{ width: `${(bookedSeats / totalSeats) * 100}%` }}>
                  {Math.round((bookedSeats / totalSeats) * 100) > 8 && `${Math.round((bookedSeats / totalSeats) * 100)}%`}
                </div>
              )}
              {heldSeats > 0 && (
                <div className="h-full bg-amber-400 transition-all duration-700"
                  style={{ width: `${(heldSeats / totalSeats) * 100}%` }} />
              )}
            </div>
            <div className="flex gap-6 text-xs text-slate-500">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> {bookedSeats} Booked</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" /> {heldSeats} Held</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-slate-200 inline-block" /> {availableSeats} Available</span>
            </div>
          </div>

          {/* Events table */}
          {events.length === 0 ? (
            <div className="text-center bg-white border border-dashed border-slate-200 rounded-2xl p-16">
              <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-indigo-400" />
              </div>
              <h2 className="text-xl font-bold text-slate-700 mb-2">No events yet</h2>
              <p className="text-slate-400 text-sm mb-6">Create your first event and start selling seats.</p>
              <Link to="/create-event" className="btn-primary">
                <PlusCircle className="w-4 h-4" /> Create Event
              </Link>
            </div>
          ) : (
            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-50 flex items-center justify-between">
                <h2 className="font-bold text-slate-800 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-blue-500" /> Your Events
                </h2>
                <span className="text-xs text-slate-400">{events.length} total</span>
              </div>

              <div className="divide-y divide-slate-50">
                {events.map((event) => {
                  const bookPct  = event.capacity > 0 ? (event.confirmed_bookings / event.capacity) * 100 : 0;
                  const holdPct  = event.capacity > 0 ? (event.active_holds / event.capacity) * 100 : 0;

                  return (
                    <div key={event.id} className="px-6 py-5 hover:bg-slate-50 transition-colors">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <h3 className="font-bold text-slate-800 text-sm">{event.name}</h3>
                            <AvailabilityBadge available={event.available} capacity={event.capacity} />
                          </div>
                          <div className="flex flex-wrap gap-3 text-xs text-slate-400 mb-3">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" /> {formatDateShort(event.event_date)}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" /> {event.location}
                            </span>
                          </div>

                          {/* Mini inventory bars */}
                          <div className="max-w-xs space-y-1.5">
                            <div className="flex items-center gap-2 text-xs text-slate-400">
                              <span className="w-16 text-right">Booked</span>
                              <div className="flex-1"><MiniBar value={event.confirmed_bookings} max={event.capacity} color="bg-emerald-500" /></div>
                              <span className="w-6">{event.confirmed_bookings}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-slate-400">
                              <span className="w-16 text-right">Held</span>
                              <div className="flex-1"><MiniBar value={event.active_holds} max={event.capacity} color="bg-amber-400" /></div>
                              <span className="w-6">{event.active_holds}</span>
                            </div>
                          </div>
                        </div>

                        {/* Numeric summary */}
                        <div className="flex gap-5 text-center flex-shrink-0">
                          <div>
                            <p className="text-xs text-slate-400">Capacity</p>
                            <p className="text-2xl font-black text-slate-800">{event.capacity}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-400">Available</p>
                            <p className={`text-2xl font-black ${event.available === 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                              {event.available}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-400">Fill rate</p>
                            <p className="text-2xl font-black text-slate-800">{Math.round(bookPct + holdPct)}%</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
