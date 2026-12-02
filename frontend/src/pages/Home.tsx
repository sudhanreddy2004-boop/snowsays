/**
 * Home.tsx — Real-world Bus Booking Landing Page with Route Search Bar,
 * live featured buses, animated stats, and G1-G5 concurrency guarantees.
 */

import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, ArrowLeftRight, Ticket, Shield, Zap, Clock, Users, Bus,
  Star, CheckCircle2, TrendingUp, Lock, RefreshCw, MapPin, Search,
} from 'lucide-react';
import EventCard from '../components/events/EventCard';
import { eventService } from '../services/eventService';
import type { Event } from '../types';

function useCounter(target: number, duration = 1500, started = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!started) return;
    let start: number | null = null;
    const step = (ts: number) => {
      if (!start) start = ts;
      const pct = Math.min((ts - start) / duration, 1);
      setCount(Math.floor(pct * target));
      if (pct < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, started]);
  return count;
}

function StatCard({
  value, label, suffix = '', started,
}: { value: number; label: string; suffix?: string; started: boolean }) {
  const count = useCounter(value, 1800, started);
  return (
    <div className="text-center">
      <div className="text-5xl font-black text-white animate-count-up">
        {count.toLocaleString()}{suffix}
      </div>
      <div className="mt-2 text-blue-200 text-sm font-medium">{label}</div>
    </div>
  );
}

function FeatureCard({
  icon, title, description, delay,
}: { icon: React.ReactNode; title: string; description: string; delay: string }) {
  return (
    <div className={`group bg-white rounded-2xl p-6 border border-slate-100 card-hover animate-fade-up ${delay}`}>
      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white mb-4 shadow-lg group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <h3 className="font-bold text-slate-800 text-lg mb-2">{title}</h3>
      <p className="text-slate-500 text-sm leading-relaxed">{description}</p>
    </div>
  );
}

function StepCard({
  number, title, description, delay,
}: { number: string; title: string; description: string; delay: string }) {
  return (
    <div className={`flex gap-5 animate-fade-up ${delay}`}>
      <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-black text-lg flex items-center justify-center shadow-lg">
        {number}
      </div>
      <div className="pt-1">
        <h3 className="font-bold text-slate-800 mb-1">{title}</h3>
        <p className="text-slate-500 text-sm leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

function Testimonial({
  name, role, text, avatar, delay,
}: { name: string; role: string; text: string; avatar: string; delay: string }) {
  return (
    <div className={`bg-white border border-slate-100 rounded-2xl p-6 card-hover animate-fade-up shadow-sm ${delay}`}>
      <div className="flex gap-1 mb-3">
        {[...Array(5)].map((_, i) => (
          <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
        ))}
      </div>
      <p className="text-slate-600 text-sm leading-relaxed mb-4">"{text}"</p>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
          {avatar}
        </div>
        <div>
          <p className="font-semibold text-slate-800 text-sm">{name}</p>
          <p className="text-slate-400 text-xs">{role}</p>
        </div>
      </div>
    </div>
  );
}

const POPULAR_ROUTES = [
  { from: 'Bangalore', to: 'Mysore' },
  { from: 'Hyderabad', to: 'Bangalore' },
  { from: 'Mumbai', to: 'Pune' },
  { from: 'Chennai', to: 'Pondicherry' },
];

export default function Home() {
  const navigate = useNavigate();
  const [events, setEvents] = useState<Event[]>([]);
  const [eventsError, setEventsError] = useState(false);
  const [statsVisible, setStatsVisible] = useState(false);
  const statsRef = useRef<HTMLDivElement>(null);

  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');

  useEffect(() => {
    eventService.getAll().then(setEvents).catch(() => setEventsError(true));
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setStatsVisible(true); },
      { threshold: 0.3 }
    );
    if (statsRef.current) observer.observe(statsRef.current);
    return () => observer.disconnect();
  }, []);

  const handleRouteSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (fromCity.trim()) params.set('from', fromCity.trim());
    if (toCity.trim()) params.set('to', toCity.trim());
    navigate(`/events${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <>
      {/* ── HERO WITH BUS SEARCH WIDGET ────────────────────────────────── */}
      <section className="hero-bg min-h-[88vh] flex flex-col justify-center relative">
        <div className="absolute top-20 right-20 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-10 w-56 h-56 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10 w-full">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-blue-200 border border-blue-400/25 bg-blue-400/10 mb-6 animate-fade-up">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Live 2+2 Coach Seat Map • PostgreSQL Row-Level Locking
            </div>

            <h1 className="text-5xl sm:text-7xl font-black leading-[1.05] text-white animate-fade-up delay-100">
              Pick Your Bus.
              <br />
              <span className="gradient-text">Choose Your Seat.</span>
            </h1>

            <p className="mt-6 text-lg sm:text-xl text-blue-100/80 max-w-2xl leading-relaxed animate-fade-up delay-200">
              Book intercity luxury buses with a real interactive seat map. Lock exact window or aisle seats for 2 minutes with zero overselling.
            </p>
          </div>

          {/* ── Real-World Route Search Box ── */}
          <form
            onSubmit={handleRouteSearch}
            className="mt-10 bg-white rounded-2xl p-3 sm:p-4 shadow-2xl border border-white/20 max-w-4xl animate-fade-up delay-300"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <div className="md:col-span-4 relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />
                <input
                  type="text"
                  value={fromCity}
                  onChange={(e) => setFromCity(e.target.value)}
                  placeholder="From (e.g. Bangalore)"
                  className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div className="md:col-span-1 flex justify-center">
                <button
                  type="button"
                  onClick={() => { setFromCity(toCity); setToCity(fromCity); }}
                  title="Swap origin & destination"
                  className="p-2.5 rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-600 transition-colors"
                >
                  <ArrowLeftRight className="w-4 h-4" />
                </button>
              </div>

              <div className="md:col-span-4 relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-600" />
                <input
                  type="text"
                  value={toCity}
                  onChange={(e) => setToCity(e.target.value)}
                  placeholder="To (e.g. Mysore)"
                  className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div className="md:col-span-3">
                <button
                  type="submit"
                  className="w-full btn-primary py-3.5 text-sm font-bold"
                >
                  <Search className="w-4 h-4" /> Search Buses
                </button>
              </div>
            </div>

            {/* Popular route quick chips */}
            <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-400 font-semibold">Popular routes:</span>
              {POPULAR_ROUTES.map((r) => (
                <Link
                  key={`${r.from}-${r.to}`}
                  to={`/events?from=${encodeURIComponent(r.from)}&to=${encodeURIComponent(r.to)}`}
                  className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-600 font-medium transition-colors"
                >
                  {r.from} → {r.to}
                </Link>
              ))}
            </div>
          </form>

          {/* Trust badges */}
          <div className="mt-10 flex flex-wrap gap-6 animate-fade-up delay-400">
            {[
              { icon: <Shield className="w-4 h-4" />, text: 'No double-booked seats (G1 locks)' },
              { icon: <Clock className="w-4 h-4" />, text: '2-min live seat hold timer' },
              { icon: <Lock className="w-4 h-4" />, text: 'JWT-secured passenger accounts' },
              { icon: <RefreshCw className="w-4 h-4" />, text: 'Idempotent ticket confirmation' },
            ].map(({ icon, text }) => (
              <div key={text} className="flex items-center gap-2 text-blue-200/75 text-sm">
                <span className="text-blue-400">{icon}</span>
                {text}
              </div>
            ))}
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 80L1440 80L1440 30Q1080 80 720 30Q360 -20 0 30L0 80Z" fill="#f8fafc" />
          </svg>
        </div>
      </section>

      {/* ── STATS ────────────────────────────────────────────────────── */}
      <section
        ref={statsRef}
        className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 py-16"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <StatCard value={12400} label="Seats booked safely" suffix="+" started={statsVisible} />
            <StatCard value={24} label="Intercity bus routes" suffix="+" started={statsVisible} />
            <StatCard value={100} label="Zero overselling" suffix="%" started={statsVisible} />
            <StatCard value={2} label="Minute seat hold" suffix="m" started={statsVisible} />
          </div>
        </div>
      </section>

      {/* ── FEATURED BUSES ───────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex items-end justify-between mb-10">
          <div>
            <span className="text-sm font-bold text-blue-600 uppercase tracking-wider">Live Departures</span>
            <h2 className="mt-1 text-4xl font-black text-slate-900">Popular Bus Routes</h2>
            <p className="mt-2 text-slate-500">
              Select any route to open its interactive 2+2 coach seat map.
            </p>
          </div>
          <Link
            to="/events"
            className="hidden sm:flex items-center gap-2 text-blue-600 font-semibold hover:gap-3 transition-all"
          >
            View all buses <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {eventsError ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-10 text-center text-amber-800">
            <Zap className="w-10 h-10 mx-auto mb-3 text-amber-500" />
            <p className="font-semibold">Backend is offline</p>
            <p className="text-sm mt-1">Start PostgreSQL and the Node.js API server, then refresh.</p>
          </div>
        ) : events.length ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.slice(0, 6).map((event, i) => (
              <div key={event.id} className={`animate-fade-up delay-${Math.min(i * 100, 500)}`}>
                <EventCard event={event} />
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-14 text-center text-slate-400">
            <Bus className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No trips scheduled yet — seed the database to see routes here.</p>
          </div>
        )}

        <div className="mt-8 text-center sm:hidden">
          <Link to="/events" className="btn-primary">
            View all buses <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────────────────────── */}
      <section className="bg-white border-y border-slate-100 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-sm font-bold text-blue-600 uppercase tracking-wider">Booking Flow</span>
            <h2 className="mt-1 text-4xl font-black text-slate-900">How Bus Booking Works</h2>
            <p className="mt-3 text-slate-500 max-w-xl mx-auto">
              Real-world seat selection backed by PostgreSQL transactions.
            </p>
          </div>
          <div className="max-w-2xl mx-auto space-y-10">
            <StepCard
              number="1"
              delay="delay-100"
              title="Search Route & Pick Exact Seats"
              description="Open any bus to view the 2+2 coach seat map (Window A/D, Aisle B/C). See booked, held, and available seats in real time."
            />
            <div className="border-l-2 border-dashed border-slate-200 h-6 ml-6" />
            <StepCard
              number="2"
              delay="delay-200"
              title="Lock Seats for 2 Minutes"
              description="Click 'Hold Seats' and PostgreSQL SELECT FOR UPDATE locks your chosen seat numbers so nobody else can take them."
            />
            <div className="border-l-2 border-dashed border-slate-200 h-6 ml-6" />
            <StepCard
              number="3"
              delay="delay-300"
              title="Get Your E-Ticket Boarding Pass"
              description="Confirm inside My Holds before the countdown reaches 0:00 to receive your E-Ticket with PNR, boarding point, and seat numbers."
            />
          </div>
        </div>
      </section>

      {/* ── FEATURES ─────────────────────────────────────────────────── */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <span className="text-sm font-bold text-blue-600 uppercase tracking-wider">Engineering</span>
          <h2 className="mt-1 text-4xl font-black text-slate-900">Production-Grade Concurrency</h2>
          <p className="mt-3 text-slate-500 max-w-xl mx-auto">
            Built for real-world traffic where multiple passengers click the exact same window seat at the same millisecond.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <FeatureCard delay="delay-100" icon={<Shield className="w-6 h-6" />}
            title="Seat-Level Locking (G1)"
            description="SELECT FOR UPDATE row locking serializes concurrent bookings so two passengers can never lock seat 1A at the same time."
          />
          <FeatureCard delay="delay-200" icon={<Clock className="w-6 h-6" />}
            title="Auto Hold Expiry (G2)"
            description="Unconfirmed holds expire automatically after 2 minutes via lazy checks and a 30-second background job, freeing seats back onto the map."
          />
          <FeatureCard delay="delay-300" icon={<RefreshCw className="w-6 h-6" />}
            title="Idempotent Checkout (G3)"
            description="Retrying a booking confirmation uses an idempotency key + unique DB constraint to return your original ticket without double charging."
          />
          <FeatureCard delay="delay-100" icon={<Lock className="w-6 h-6" />}
            title="Server-Side Auth (G4)"
            description="JWT authentication and ownership checks prevent unauthorized cancellation or confirmation of another passenger's seats."
          />
          <FeatureCard delay="delay-200" icon={<TrendingUp className="w-6 h-6" />}
            title="Exact Inventory (G5)"
            description="Seat map and availability counts are computed directly from active holds and confirmed bookings in PostgreSQL."
          />
          <FeatureCard delay="delay-300" icon={<Users className="w-6 h-6" />}
            title="Fleet Operator Console"
            description="Bus operators can publish new routes with custom fares, boarding points, and monitor real-time coach occupancy."
          />
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────────────────────── */}
      <section className="bg-gradient-to-br from-slate-50 to-blue-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-sm font-bold text-blue-600 uppercase tracking-wider">Traveler Reviews</span>
            <h2 className="mt-1 text-4xl font-black text-slate-900">What Passengers Say</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <Testimonial delay="delay-100" avatar="AR"
              name="Arjun Reddy" role="Bangalore → Mysore Commuter"
              text="Being able to pick my exact window seat 1A on the bus layout and see it lock immediately with the 2-minute countdown feels just like RedBus."
            />
            <Testimonial delay="delay-200" avatar="PM"
              name="Priya Mehta" role="Weekend Traveler"
              text="Tested booking the same seat from two browser sessions simultaneously — only one succeeded and the second got a clear conflict alert."
            />
            <Testimonial delay="delay-300" avatar="KS"
              name="Kiran Sharma" role="Fleet Operator"
              text="Adding a new Volvo AC route with boarding points and tracking exact seat occupancy from the operator console takes seconds."
            />
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ───────────────────────────────────────────────── */}
      <section className="hero-bg py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-blue-200 border border-blue-400/25 bg-blue-400/10 mb-6">
            <Ticket className="w-4 h-4" />
            Ready to travel?
          </div>
          <h2 className="text-4xl sm:text-5xl font-black text-white mb-4">
            Your window seat is waiting.
          </h2>
          <p className="text-blue-200/80 text-lg mb-10">
            Create a free account and reserve seats on live intercity buses right now.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/register" className="btn-primary text-base px-8 py-3.5">
              Create Free Account <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/events" className="btn-secondary bg-white/10 border-white/20 text-white hover:bg-white/20 text-base px-8 py-3.5">
              <CheckCircle2 className="w-5 h-5" /> Browse Buses
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
