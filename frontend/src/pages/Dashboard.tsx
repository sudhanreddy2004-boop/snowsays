/**
 * Dashboard.tsx — User dashboard with stats, hold alerts, and event preview.
 */

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Calendar, Ticket, ArrowRight, AlertCircle, TrendingUp, User } from 'lucide-react';
import DashboardSidebar from '../components/dashboard/DashboardSidebar';
import { useAuth } from '../hooks/useAuth';
import { eventService } from '../services/eventService';
import { bookingService } from '../services/bookingService';
import { formatDateShort } from '../utils/formatters';
import type { Booking, Event, Hold } from '../types';

export default function Dashboard() {
  const { user } = useAuth();
  const [events,   setEvents]   = useState<Event[]>([]);
  const [holds,    setHolds]    = useState<Hold[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    eventService.getAll().then(setEvents).catch(console.error);
    bookingService.getMyHolds().then(setHolds).catch(console.error);
    bookingService.getMyBookings().then(setBookings).catch(console.error);
  }, []);

  const activeHolds      = holds.filter((h) => h.status === 'ACTIVE');
  const confirmedBookings = bookings.filter((b) => b.status === 'CONFIRMED');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Welcome banner */}
      <div className="relative bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 rounded-3xl p-8 mb-10 overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
        <div className="relative flex items-center justify-between gap-6">
          <div>
            <p className="text-blue-200 text-sm font-medium mb-1">Welcome back</p>
            <h1 className="text-3xl font-black text-white">
              {user?.name} 👋
            </h1>
            <p className="text-blue-200 mt-2 text-sm">
              {activeHolds.length > 0
                ? `⚡ You have ${activeHolds.length} active seat hold${activeHolds.length > 1 ? 's' : ''} waiting to be confirmed!`
                : 'Search intercity bus routes and pick your favorite window seat.'}
            </p>
          </div>
          <div className="hidden sm:block">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
              <User className="w-8 h-8 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Alert: active holds needing confirmation */}
      {activeHolds.length > 0 && (
        <div className="mb-6 bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3 animate-fade-up">
          <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0" />
          <p className="text-amber-800 text-sm font-medium">
            You have <strong>{activeHolds.length}</strong> seat hold{activeHolds.length > 1 ? 's' : ''} that expire soon.
          </p>
          <Link to="/my-holds" className="ml-auto btn-primary text-xs px-4 py-2 flex-shrink-0">
            Confirm Now <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      <div className="flex gap-8">
        <DashboardSidebar />

        <div className="flex-1 min-w-0">
          {/* Stats grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
            {[
              {
                label: 'Available Bus Trips',
                value: events.length,
                icon: <Calendar className="w-6 h-6" />,
                gradient: 'from-blue-500 to-indigo-600',
                link: '/events',
              },
              {
                label: 'Active Seat Holds',
                value: activeHolds.length,
                icon: <Ticket className="w-6 h-6" />,
                gradient: activeHolds.length > 0 ? 'from-amber-500 to-orange-600' : 'from-slate-400 to-slate-500',
                link: '/my-holds',
              },
              {
                label: 'Confirmed Tickets',
                value: confirmedBookings.length,
                icon: <BookOpen className="w-6 h-6" />,
                gradient: 'from-emerald-500 to-teal-600',
                link: '/my-bookings',
              },
            ].map(({ label, value, icon, gradient, link }) => (
              <Link key={label} to={link}
                className="relative bg-white border border-slate-100 rounded-2xl p-6 shadow-sm card-hover overflow-hidden group">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white mb-4 shadow-lg`}>
                  {icon}
                </div>
                <p className="text-sm text-slate-500 font-medium">{label}</p>
                <p className="text-4xl font-black text-slate-800 mt-1">{value}</p>
                <ArrowRight className="absolute bottom-5 right-5 w-4 h-4 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all" />
              </Link>
            ))}
          </div>

          {/* Upcoming events */}
          {events.length > 0 && (
            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden mb-6">
              <div className="px-6 py-4 border-b border-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-blue-500" />
                  <h2 className="font-bold text-slate-800">Upcoming Departures</h2>
                </div>
                <Link to="/events" className="text-blue-600 text-xs font-semibold hover:underline">
                  View all →
                </Link>
              </div>
              <div className="divide-y divide-slate-50">
                {events.slice(0, 4).map((event) => (
                  <Link key={event.id} to={`/events/${event.id}`}
                    className="flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition-colors group">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-800 text-sm truncate group-hover:text-blue-600 transition-colors">
                        {event.name}
                      </p>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-slate-400">{formatDateShort(event.event_date)}</span>
                        <span className="text-xs text-slate-400">· {event.location}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 ml-4 flex-shrink-0">
                      <span className={`text-xs font-bold rounded-full px-2.5 py-1 ${
                        event.available === 0
                          ? 'bg-red-100 text-red-600'
                          : event.available <= event.capacity * 0.15
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {event.available === 0 ? 'Sold out' : `${event.available} left`}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-500 transition-colors" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Quick actions */}
          <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6">
            <h2 className="font-bold text-slate-800 mb-4">Quick Actions</h2>
            <div className="flex flex-wrap gap-3">
              <Link to="/events" className="btn-primary text-sm">
                <Calendar className="w-4 h-4" /> Browse Buses
              </Link>
              {activeHolds.length > 0 && (
                <Link to="/my-holds" className="bg-amber-500 hover:bg-amber-600 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors flex items-center gap-2 shadow-sm">
                  <Ticket className="w-4 h-4" /> Confirm Holds ({activeHolds.length})
                </Link>
              )}
              <Link to="/my-bookings" className="btn-secondary text-sm">
                <BookOpen className="w-4 h-4" /> My Tickets
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
