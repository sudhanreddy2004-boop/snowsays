/**
 * useCountdown.ts — Countdown timer hook for hold expiration.
 *
 * Takes an ISO timestamp (the hold's expires_at from the server) and
 * returns seconds remaining. When it reaches 0, the hold has expired.
 *
 * The server is the FINAL authority on expiry — this timer is only
 * decorative. The backend always checks server-side timestamps.
 */

import { useState, useEffect } from 'react';

export function useCountdown(expiresAt: string | null): {
  secondsLeft: number;
  isExpired: boolean;
  formatted: string;
} {
  const [secondsLeft, setSecondsLeft] = useState<number>(0);

  useEffect(() => {
    if (!expiresAt) return;

    const calculateSeconds = () => {
      const diff = Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000);
      return Math.max(0, diff);
    };

    setSecondsLeft(calculateSeconds());

    const interval = setInterval(() => {
      const remaining = calculateSeconds();
      setSecondsLeft(remaining);
      if (remaining === 0) clearInterval(interval);
    }, 1000);

    return () => clearInterval(interval);
  }, [expiresAt]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const formatted = `${minutes}:${seconds.toString().padStart(2, '0')}`;

  return { secondsLeft, isExpired: secondsLeft === 0, formatted };
}
