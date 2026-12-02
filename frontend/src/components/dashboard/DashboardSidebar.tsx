/**
 * DashboardSidebar.tsx — Sidebar navigation for authenticated users.
 *
 * Renders different links depending on whether the user is an organizer.
 */

import { NavLink } from 'react-router-dom';
import {
  BookOpen,
  Bus,
  LayoutDashboard,
  PlusCircle,
  Ticket,
  User,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface LinkItem {
  to: string;
  icon: React.ReactNode;
  label: string;
}

const USER_LINKS: LinkItem[] = [
  { to: '/dashboard',    icon: <LayoutDashboard className="w-4 h-4" />, label: 'Dashboard' },
  { to: '/events',       icon: <Bus className="w-4 h-4" />,             label: 'Browse Buses' },
  { to: '/my-holds',     icon: <Ticket className="w-4 h-4" />,          label: 'My Holds' },
  { to: '/my-bookings',  icon: <BookOpen className="w-4 h-4" />,        label: 'My Tickets' },
  { to: '/profile',      icon: <User className="w-4 h-4" />,            label: 'Profile' },
];

const ORGANIZER_LINKS: LinkItem[] = [
  { to: '/organizer',    icon: <LayoutDashboard className="w-4 h-4" />, label: 'Operator Panel' },
  { to: '/create-event', icon: <PlusCircle className="w-4 h-4" />,      label: 'Add Bus Route' },
  { to: '/events',       icon: <Bus className="w-4 h-4" />,             label: 'All Buses' },
  { to: '/profile',      icon: <User className="w-4 h-4" />,            label: 'Profile' },
];

export default function DashboardSidebar() {
  const { isOrganizer } = useAuth();
  const links = isOrganizer ? ORGANIZER_LINKS : USER_LINKS;

  return (
    <aside className="w-56 flex-shrink-0">
      <nav className="bg-white border border-slate-100 rounded-2xl p-3 space-y-1 shadow-sm">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'
              }`
            }
          >
            {link.icon}
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
