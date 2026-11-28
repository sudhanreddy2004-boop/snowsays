import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Ticket, Menu, X, Calendar, BookOpen, LogOut, User, PlusCircle, LayoutDashboard } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { isAuthenticated, isOrganizer, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path: string) =>
    location.pathname === path
      ? 'text-blue-600 font-semibold'
      : 'text-slate-600 hover:text-blue-600';

  return (
    <nav className="bg-white/95 backdrop-blur-sm border-b border-slate-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-blue-200 transition-shadow">
              <Ticket className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl text-slate-800 tracking-tight">
              Event<span className="text-blue-600">Book</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/events" className={`flex items-center gap-1.5 text-sm transition-colors ${isActive('/events')}`}>
              <Calendar className="w-4 h-4" /> Events
            </Link>
            {isAuthenticated && (
              <>
                <Link to="/my-bookings" className={`flex items-center gap-1.5 text-sm transition-colors ${isActive('/my-bookings')}`}>
                  <BookOpen className="w-4 h-4" /> My Bookings
                </Link>
                <Link to="/my-holds" className={`flex items-center gap-1.5 text-sm transition-colors ${isActive('/my-holds')}`}>
                  <Ticket className="w-4 h-4" /> My Holds
                </Link>
                {isOrganizer && (
                  <>
                    <Link to="/organizer" className={`flex items-center gap-1.5 text-sm transition-colors ${isActive('/organizer')}`}>
                      <LayoutDashboard className="w-4 h-4" /> Dashboard
                    </Link>
                    <Link to="/create-event" className={`flex items-center gap-1.5 text-sm transition-colors ${isActive('/create-event')}`}>
                      <PlusCircle className="w-4 h-4" /> Create Event
                    </Link>
                  </>
                )}
              </>
            )}
          </div>

          {/* Auth buttons */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <Link to="/profile" className="flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600 transition-colors">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-blue-600" />
                  </div>
                  <span className="font-medium">{user?.name.split(' ')[0]}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-red-500 transition-colors"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors shadow-sm"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
            id="mobile-menu-toggle"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-3">
          <Link to="/events" className="flex items-center gap-2 text-slate-700 hover:text-blue-600 py-2" onClick={() => setMobileOpen(false)}>
            <Calendar className="w-4 h-4" /> Events
          </Link>
          {isAuthenticated ? (
            <>
              <Link to="/my-bookings" className="flex items-center gap-2 text-slate-700 hover:text-blue-600 py-2" onClick={() => setMobileOpen(false)}>
                <BookOpen className="w-4 h-4" /> My Bookings
              </Link>
              <Link to="/my-holds" className="flex items-center gap-2 text-slate-700 hover:text-blue-600 py-2" onClick={() => setMobileOpen(false)}>
                <Ticket className="w-4 h-4" /> My Holds
              </Link>
              {isOrganizer && (
                <>
                  <Link to="/organizer" className="flex items-center gap-2 text-slate-700 hover:text-blue-600 py-2" onClick={() => setMobileOpen(false)}>
                    <LayoutDashboard className="w-4 h-4" /> Organizer Dashboard
                  </Link>
                  <Link to="/create-event" className="flex items-center gap-2 text-slate-700 hover:text-blue-600 py-2" onClick={() => setMobileOpen(false)}>
                    <PlusCircle className="w-4 h-4" /> Create Event
                  </Link>
                </>
              )}
              <Link to="/profile" className="flex items-center gap-2 text-slate-700 hover:text-blue-600 py-2" onClick={() => setMobileOpen(false)}>
                <User className="w-4 h-4" /> Profile ({user?.name.split(' ')[0]})
              </Link>
              <button onClick={handleLogout} className="flex items-center gap-2 text-red-500 py-2 w-full text-left">
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="block text-slate-700 hover:text-blue-600 py-2" onClick={() => setMobileOpen(false)}>Sign In</Link>
              <Link to="/register" className="block bg-blue-600 text-white text-center py-2 rounded-lg font-medium" onClick={() => setMobileOpen(false)}>Get Started</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
