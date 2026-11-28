import { Link } from 'react-router-dom';
import { Ticket, Code2, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 py-12 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                <Ticket className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-white">EventBook</span>
            </div>
            <p className="text-sm leading-relaxed">
              Secure, real-time seat booking with no overselling — powered by PostgreSQL row-level locking.
            </p>
          </div>
          {/* Links */}
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">Quick Links</h4>
            <div className="space-y-2 text-sm">
              <Link to="/events" className="block hover:text-white transition-colors">Browse Events</Link>
              <Link to="/login" className="block hover:text-white transition-colors">Sign In</Link>
              <Link to="/register" className="block hover:text-white transition-colors">Create Account</Link>
            </div>
          </div>
          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">Project</h4>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4" />
                <span>Snovasys Hiring Challenge 2026</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                <span>event-booking-system</span>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-slate-800 mt-8 pt-8 text-center text-sm">
          <p>© 2026 EventBook — Snovasys Fresher Hiring Challenge. Built with React, Node.js &amp; PostgreSQL.</p>
        </div>
      </div>
    </footer>
  );
}
