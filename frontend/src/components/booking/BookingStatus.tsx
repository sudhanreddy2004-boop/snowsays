/**
 * BookingStatus.tsx — Badge component showing booking/hold status.
 */

type Status = 'CONFIRMED' | 'CANCELLED' | 'ACTIVE' | 'EXPIRED';

interface BookingStatusProps {
  status: Status;
}

const STATUS_STYLES: Record<Status, string> = {
  CONFIRMED: 'bg-emerald-100 text-emerald-700',
  CANCELLED: 'bg-slate-100 text-slate-500',
  ACTIVE:    'bg-blue-100 text-blue-700',
  EXPIRED:   'bg-red-100 text-red-600',
};

const STATUS_LABELS: Record<Status, string> = {
  CONFIRMED: '✓ Confirmed',
  CANCELLED: '✕ Cancelled',
  ACTIVE:    '⏳ Hold Active',
  EXPIRED:   '⌛ Expired',
};

export default function BookingStatus({ status }: BookingStatusProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
        STATUS_STYLES[status] ?? 'bg-slate-100 text-slate-500'
      }`}
    >
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}
