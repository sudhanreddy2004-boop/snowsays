/**
 * HoldTimer.tsx — Countdown timer for an active seat hold.
 *
 * Shows minutes:seconds remaining. Turns red when under 60 seconds.
 * The backend is the REAL authority on expiry — this is display-only.
 */

import { Clock } from 'lucide-react';
import { useCountdown } from '../../hooks/useCountdown';

interface HoldTimerProps {
  expiresAt: string;
}

export default function HoldTimer({ expiresAt }: HoldTimerProps) {
  const { formatted, secondsLeft, isExpired } = useCountdown(expiresAt);

  if (isExpired) {
    return (
      <div className="flex items-center gap-1.5 text-red-600 font-semibold text-sm">
        <Clock className="w-4 h-4" />
        Hold expired
      </div>
    );
  }

  const isUrgent = secondsLeft < 60;

  return (
    <div
      className={`flex items-center gap-1.5 text-sm font-semibold ${
        isUrgent ? 'text-red-600' : 'text-blue-600'
      }`}
      aria-live="polite"
      aria-label={`${formatted} remaining`}
    >
      <Clock className={`w-4 h-4 ${isUrgent ? 'animate-pulse' : ''}`} />
      {formatted} remaining
    </div>
  );
}
