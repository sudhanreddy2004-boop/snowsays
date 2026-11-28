export default function AvailabilityBadge({ available, capacity }: { available: number; capacity: number }) {
  const label = available === 0 ? 'Sold out' : available <= capacity * 0.2 ? 'Few seats left' : 'Available';
  const color = available === 0 ? 'bg-red-100 text-red-700' : available <= capacity * 0.2 ? 'bg-orange-100 text-orange-700' : 'bg-emerald-100 text-emerald-700';
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${color}`}>{label}</span>;
}
