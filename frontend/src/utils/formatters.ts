// utils/formatters.ts — Helper functions for formatting dates, numbers, etc.

/** Format an ISO date string for display (e.g., "Sat, 15 Mar 2026, 2:30 PM") */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Format just the date portion (e.g., "15 Mar 2026") */
export function formatDateShort(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/** Returns "X seats available" or "Sold out" */
export function formatAvailability(available: number): string {
  if (available === 0) return 'Sold out';
  if (available === 1) return '1 seat left';
  return `${available} seats available`;
}

/** Gets Axios error message safely */
export function getErrorMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'response' in err) {
    const axiosErr = err as { response?: { data?: { error?: string } } };
    return axiosErr.response?.data?.error || 'An error occurred.';
  }
  if (err instanceof Error) return err.message;
  return 'An unexpected error occurred.';
}

/** Capitalize first letter */
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}
