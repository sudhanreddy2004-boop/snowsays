/**
 * NotFound.tsx — Stylish 404 page.
 */

import { Link } from 'react-router-dom';
import { Ticket, Home, Calendar } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
      {/* Giant 404 */}
      <div className="relative mb-8">
        <p className="text-[150px] font-black text-slate-100 leading-none select-none">404</p>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center shadow-2xl animate-float">
            <Ticket className="w-10 h-10 text-white" />
          </div>
        </div>
      </div>

      <h1 className="text-3xl font-black text-slate-800 mb-3">Page not found</h1>
      <p className="text-slate-500 max-w-sm mb-10 leading-relaxed">
        The page you're looking for doesn't exist or has been moved. Let's get you back on track.
      </p>

      <div className="flex flex-wrap gap-3 justify-center">
        <Link to="/" className="btn-primary text-sm px-6 py-2.5">
          <Home className="w-4 h-4" /> Go Home
        </Link>
        <Link to="/events" className="btn-secondary text-sm px-6 py-2.5">
          <Calendar className="w-4 h-4" /> Browse Events
        </Link>
      </div>
    </div>
  );
}
