/**
 * Navbar.tsx — Glass-morphism sticky navbar with animated gradient logo,
 * active route highlighting, role-based links, and mobile drawer.
 */

import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  Ticket, Menu, X, Bus, BookOpen, LogOut,
  User, PlusCircle, LayoutDashboard, ChevronDown,
} from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { isAuthenticated, isOrganizer, user, logout } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(path + '/');

  const navLink = (path: string, label: string, icon: React.ReactNode) => (
    <Link
      to={path}
      className={`flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg transition-all ${
        isActive(path)
          ? 'text-blue-600 bg-blue-50'
          : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
      }`}
    >
      {icon} {label}
    </Link>
  );

  return (
    <>
      <nav className="glass sticky top-0 z-50 shadow-sm border-b border-white/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">

            {/* ── Brand ── */}
            <Link to="/" className="flex items-center gap-2.5 group flex-shrink-0">
              <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-indigo-200 group-hover:scale-105 transition-all">
                <Bus className="w-5 h-5 text-white" />
              </div>
              <span className="font-black text-xl text-slate-900 tracking-tight">
                Bus<span className="gradient-text">Book</span>
              </span>
            </Link>

            {/* ── Desktop nav ── */}
            <div className="hidden md:flex items-center gap-1">
              {navLink('/events', 'Browse Buses', <Bus className="w-4 h-4" />)}
              {isAuthenticated && !isOrganizer && (
                <>
                  {navLink('/my-holds',    'My Holds',   <Ticket className="w-4 h-4" />)}
                  {navLink('/my-bookings', 'My Tickets', <BookOpen className="w-4 h-4" />)}
                  {navLink('/dashboard',   'Dashboard',  <LayoutDashboard className="w-4 h-4" />)}
                </>
              )}
              {isOrganizer && (
                <>
                  {navLink('/organizer',    'Operator Panel', <LayoutDashboard className="w-4 h-4" />)}
                  {navLink('/create-event', 'Add Bus Route',  <PlusCircle className="w-4 h-4" />)}
                </>
              )}
            </div>

            {/* ── Auth area ── */}
            <div className="hidden md:flex items-center gap-3">
              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 text-sm font-medium text-slate-700 hover:text-blue-600 transition-colors px-3 py-1.5 rounded-xl hover:bg-slate-50"
                  >
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                      {user?.name[0]?.toUpperCase()}
                    </div>
                    {user?.name.split(' ')[0]}
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-fade-in">
                      <Link to="/profile" className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition-colors"
                        onClick={() => setUserMenuOpen(false)}>
                        <User className="w-4 h-4" /> Profile
                      </Link>
                      <div className="border-t border-slate-100 my-1" />
                      <button onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors">
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Link to="/login" className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors px-3 py-1.5">
                    Sign In
                  </Link>
                  <Link to="/register" className="btn-primary text-sm px-5 py-2">
                    Get Started
                  </Link>
                </>
              )}
            </div>

            {/* ── Mobile toggle ── */}
            <button
              className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* ── Mobile drawer ── */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex" onClick={() => setMobileOpen(false)}>
          <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm" />
          <div className="relative ml-auto w-72 h-full bg-white shadow-2xl flex flex-col py-6 px-5 overflow-y-auto animate-slide-right"
            onClick={(e) => e.stopPropagation()}>
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 mb-8" onClick={() => setMobileOpen(false)}>
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-lg flex items-center justify-center">
                <Bus className="w-4 h-4 text-white" />
              </div>
              <span className="font-black text-lg text-slate-900">Bus<span className="gradient-text">Book</span></span>
            </Link>

            <div className="space-y-1 flex-1">
              {[
                { to: '/events',       icon: <Bus className="w-4 h-4" />,       label: 'Browse Buses' },
                ...(isAuthenticated && !isOrganizer ? [
                  { to: '/my-holds',    icon: <Ticket className="w-4 h-4" />,         label: 'My Holds' },
                  { to: '/my-bookings', icon: <BookOpen className="w-4 h-4" />,       label: 'My Tickets' },
                  { to: '/dashboard',   icon: <LayoutDashboard className="w-4 h-4" />, label: 'Dashboard' },
                ] : []),
                ...(isOrganizer ? [
                  { to: '/organizer',    icon: <LayoutDashboard className="w-4 h-4" />, label: 'Operator Panel' },
                  { to: '/create-event', icon: <PlusCircle className="w-4 h-4" />,      label: 'Add Bus Route' },
                ] : []),
                ...(isAuthenticated ? [
                  { to: '/profile', icon: <User className="w-4 h-4" />, label: 'Profile' },
                ] : []),
              ].map(({ to, icon, label }) => (
                <Link key={to} to={to}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive(to) ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                  onClick={() => setMobileOpen(false)}>
                  {icon} {label}
                </Link>
              ))}
            </div>

            {/* Auth footer */}
            <div className="mt-6 pt-5 border-t border-slate-100">
              {isAuthenticated ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-slate-50">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                      {user?.name[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{user?.name}</p>
                      <p className="text-xs text-slate-400 capitalize">{user?.role.toLowerCase()}</p>
                    </div>
                  </div>
                  <button onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors">
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <Link to="/login" className="block text-center py-2.5 text-sm font-semibold text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50"
                    onClick={() => setMobileOpen(false)}>Sign In</Link>
                  <Link to="/register" className="block btn-primary text-center text-sm"
                    onClick={() => setMobileOpen(false)}>Get Started</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Close user menu on outside click */}
      {userMenuOpen && (
        <div className="fixed inset-0 z-30" onClick={() => setUserMenuOpen(false)} />
      )}
    </>
  );
}
