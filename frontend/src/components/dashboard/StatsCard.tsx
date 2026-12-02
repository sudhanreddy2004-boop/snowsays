/**
 * StatsCard.tsx — Single metric card for the dashboards.
 *
 * Shows an icon, label, and large numeric value.
 */

import type { ReactNode } from 'react';

interface StatsCardProps {
  label: string;
  value: number | string;
  icon: ReactNode;
  color?: 'blue' | 'emerald' | 'orange' | 'purple' | 'slate';
}

const COLOR_MAP = {
  blue:    'bg-blue-50 text-blue-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  orange:  'bg-orange-50 text-orange-600',
  purple:  'bg-purple-50 text-purple-600',
  slate:   'bg-slate-50 text-slate-500',
};

export default function StatsCard({
  label,
  value,
  icon,
  color = 'blue',
}: StatsCardProps) {
  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex items-start gap-4">
      {/* Icon */}
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${COLOR_MAP[color]}`}>
        {icon}
      </div>

      {/* Text */}
      <div>
        <p className="text-sm text-slate-500 font-medium">{label}</p>
        <p className="mt-1 text-3xl font-bold text-slate-800">{value}</p>
      </div>
    </div>
  );
}
