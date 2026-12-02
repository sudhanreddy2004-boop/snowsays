/**
 * Profile.tsx — Displays the signed-in user's account information.
 */

import { User, Mail, Shield, Clock } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { formatDate } from '../utils/formatters';

export default function Profile() {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-slate-800 mb-8">Profile</h1>

      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
        {/* Avatar header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-8 py-10 flex items-center gap-5">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
            <User className="w-8 h-8 text-white" />
          </div>
          <div className="text-white">
            <h2 className="text-2xl font-bold">{user.name}</h2>
            <span className="inline-flex mt-1 text-xs font-semibold bg-white/20 px-2.5 py-0.5 rounded-full">
              {user.role}
            </span>
          </div>
        </div>

        {/* Details */}
        <div className="px-8 py-6">
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="flex items-start gap-3">
              <User className="w-5 h-5 text-blue-400 mt-0.5" />
              <div>
                <dt className="text-xs text-slate-400 font-medium">Full Name</dt>
                <dd className="mt-0.5 font-semibold text-slate-800">{user.name}</dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-blue-400 mt-0.5" />
              <div>
                <dt className="text-xs text-slate-400 font-medium">Email</dt>
                <dd className="mt-0.5 font-semibold text-slate-800">{user.email}</dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-blue-400 mt-0.5" />
              <div>
                <dt className="text-xs text-slate-400 font-medium">Account Role</dt>
                <dd className="mt-0.5 font-semibold text-slate-800 capitalize">
                  {user.role.toLowerCase()}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-blue-400 mt-0.5" />
              <div>
                <dt className="text-xs text-slate-400 font-medium">Member since</dt>
                <dd className="mt-0.5 font-semibold text-slate-800">
                  {formatDate(user.created_at)}
                </dd>
              </div>
            </div>
          </dl>
        </div>

        {/* Footer */}
        <div className="px-8 py-5 border-t border-slate-50 flex justify-end">
          <button
            onClick={logout}
            className="text-sm text-red-500 hover:text-red-700 font-semibold transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
