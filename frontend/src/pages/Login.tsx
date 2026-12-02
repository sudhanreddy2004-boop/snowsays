/**
 * Login.tsx — Polished sign-in page with branding and demo credentials.
 */

import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, Eye, EyeOff, Ticket } from 'lucide-react';
import ErrorMessage from '../components/common/ErrorMessage';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage } from '../utils/formatters';

export default function Login() {
  const { login } = useAuth();
  const navigate  = useNavigate();

  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPw,   setShowPw]   = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try { await login(email, password); navigate('/dashboard'); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setLoading(false); }
  };

  const fillDemo = (role: 'organizer' | 'user') => {
    setEmail(role === 'organizer' ? 'organizer@example.com' : 'alice@example.com');
    setPassword('Password123!');
  };

  return (
    <div className="min-h-[80vh] flex">
      {/* Left decorative panel */}
      <div className="hidden lg:flex flex-1 hero-bg items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
        <div className="relative text-center px-10">
          <div className="w-20 h-20 bg-white/10 rounded-3xl flex items-center justify-center mx-auto mb-6 animate-float">
            <Ticket className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl font-black text-white mb-3">EventBook</h2>
          <p className="text-blue-200 text-sm leading-relaxed max-w-xs mx-auto">
            Real-time seat reservations with PostgreSQL row-level locking.
            No overselling. Ever.
          </p>
        </div>
      </div>

      {/* Right: form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-white">
        <div className="w-full max-w-sm">
          {/* Logo (mobile) */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center">
              <Ticket className="w-5 h-5 text-white" />
            </div>
            <span className="font-black text-xl">Event<span className="gradient-text">Book</span></span>
          </div>

          <div className="flex items-center gap-3 mb-2">
            <LogIn className="w-6 h-6 text-blue-600" />
            <h1 className="text-2xl font-black text-slate-900">Welcome back</h1>
          </div>
          <p className="text-slate-500 text-sm mb-7">Sign in to manage your bookings.</p>

          {error && <div className="mb-5"><ErrorMessage message={error} /></div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
              <input type="email" required autoComplete="email" value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com" className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} required autoComplete="current-password"
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••" className="input-field pr-11" />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-500">
            Don't have an account?{' '}
            <Link to="/register" className="text-blue-600 font-semibold hover:underline">Create one</Link>
          </p>

          {/* Demo credentials */}
          <div className="mt-7 bg-gradient-to-br from-slate-50 to-blue-50 border border-slate-100 rounded-2xl p-4">
            <p className="text-xs font-bold text-slate-600 mb-3 uppercase tracking-wide">Demo Accounts</p>
            <div className="space-y-2">
              <button onClick={() => fillDemo('organizer')}
                className="w-full text-left text-xs bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50 rounded-xl px-3 py-2 transition-all">
                <span className="font-semibold text-slate-700">Organizer:</span>{' '}
                <span className="text-slate-500">organizer@example.com / Password123!</span>
              </button>
              <button onClick={() => fillDemo('user')}
                className="w-full text-left text-xs bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50 rounded-xl px-3 py-2 transition-all">
                <span className="font-semibold text-slate-700">User:</span>{' '}
                <span className="text-slate-500">alice@example.com / Password123!</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
