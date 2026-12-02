/**
 * Footer.tsx — Professional footer with branding, links, tech stack, and G1-G5 badges.
 */

import { Link } from 'react-router-dom';
import { Bus, Shield, Zap, Clock, Lock, TrendingUp, Code2 } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 mt-auto">
      {/* ── G1–G5 guarantee strip ── */}
      <div className="border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-wrap gap-4 justify-center">
            {[
              { icon: <Shield className="w-3.5 h-3.5" />, label: 'G1 No Overselling' },
              { icon: <Clock className="w-3.5 h-3.5" />,  label: 'G2 Auto Hold Expiry' },
              { icon: <Zap className="w-3.5 h-3.5" />,    label: 'G3 Idempotent Confirm' },
              { icon: <Lock className="w-3.5 h-3.5" />,   label: 'G4 Server-Side Auth' },
              { icon: <TrendingUp className="w-3.5 h-3.5" />, label: 'G5 Exact Inventory' },
            ].map(({ icon, label }) => (
              <span key={label}
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 border border-slate-800 rounded-full px-3 py-1.5 hover:border-blue-800 hover:text-blue-400 transition-colors">
                <span className="text-blue-500">{icon}</span>
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ── Main footer content ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-4 group">
              <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                <Bus className="w-5 h-5 text-white" />
              </div>
              <span className="font-black text-lg text-white">Bus<span className="text-blue-400">Book</span></span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-500">
              Real-time bus &amp; coach seat booking with interactive 2+2 seat maps and PostgreSQL row-level locking.
              Built for the Snovasys Hiring Challenge 2026.
            </p>
            <div className="flex items-center gap-2 mt-4 text-xs text-slate-600">
              <Code2 className="w-3.5 h-3.5" />
              <span>Snovasys Fresher Challenge 2026</span>
            </div>
          </div>

          {/* Features */}
          <div>
            <h4 className="text-white font-bold mb-4 text-sm">Platform</h4>
            <div className="space-y-2.5 text-sm">
              <Link to="/events"    className="block hover:text-white transition-colors">Browse Events</Link>
              <Link to="/my-holds"  className="block hover:text-white transition-colors">My Holds</Link>
              <Link to="/my-bookings" className="block hover:text-white transition-colors">My Bookings</Link>
              <Link to="/dashboard" className="block hover:text-white transition-colors">Dashboard</Link>
            </div>
          </div>

          {/* Account */}
          <div>
            <h4 className="text-white font-bold mb-4 text-sm">Account</h4>
            <div className="space-y-2.5 text-sm">
              <Link to="/login"    className="block hover:text-white transition-colors">Sign In</Link>
              <Link to="/register" className="block hover:text-white transition-colors">Create Account</Link>
              <Link to="/profile"  className="block hover:text-white transition-colors">Profile</Link>
              <Link to="/organizer" className="block hover:text-white transition-colors">Organizer Panel</Link>
            </div>
          </div>

          {/* Tech stack */}
          <div>
            <h4 className="text-white font-bold mb-4 text-sm">Tech Stack</h4>
            <div className="space-y-2 text-sm">
              {[
                'React 18 + TypeScript',
                'Vite + Tailwind CSS',
                'Node.js + Express',
                'PostgreSQL 16',
                'JWT + bcrypt',
                'Vitest + Supertest',
              ].map((t) => (
                <p key={t} className="text-slate-500 text-xs">{t}</p>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-slate-800 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <p>© 2026 EventBook — Snovasys Fresher Hiring Challenge. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            Built with <span className="text-red-500">♥</span> using React, Node.js &amp; PostgreSQL
          </p>
        </div>
      </div>
    </footer>
  );
}
