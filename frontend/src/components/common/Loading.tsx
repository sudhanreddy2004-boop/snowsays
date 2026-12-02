/**
 * Loading.tsx — Branded animated loading spinner.
 */

import { Ticket } from 'lucide-react';

export default function Loading({ message = 'Loading…' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[300px] gap-4">
      <div className="relative">
        {/* Outer ring */}
        <div className="w-14 h-14 rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin" />
        {/* Inner icon */}
        <div className="absolute inset-0 flex items-center justify-center">
          <Ticket className="w-5 h-5 text-blue-600" />
        </div>
      </div>
      <p className="text-slate-500 text-sm font-medium animate-pulse">{message}</p>
    </div>
  );
}
