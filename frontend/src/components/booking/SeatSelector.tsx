/**
 * SeatSelector.tsx — Real-world interactive 2+2 Coach / Bus Seat Map.
 *
 * Displays:
 *   - Bus front cabin (Entry door on left, Driver wheel on right)
 *   - Interactive seat rows (A Window, B Aisle | Aisle | C Aisle, D Window)
 *   - Live seat states: AVAILABLE, SELECTED, HELD (by others), MINE (your active hold), BOOKED
 *   - Window seat quick-filter & seat legend
 */

import { Disc3, DoorOpen, Lock, Clock, Check, Sparkles } from 'lucide-react';
import type { SeatMapItem } from '../../types';

interface SeatSelectorProps {
  seats: SeatMapItem[];
  selectedSeats: string[];
  onToggleSeat: (label: string) => void;
  onClearSelection?: () => void;
  priceInr?: number;
  maxSelectable?: number;
}

export default function SeatSelector({
  seats,
  selectedSeats,
  onToggleSeat,
  onClearSelection,
  priceInr = 499,
  maxSelectable = 6,
}: SeatSelectorProps) {
  // Group seats into rows of up to 4 (A, B | aisle | C, D)
  const rowsMap = new Map<number, Record<'A' | 'B' | 'C' | 'D', SeatMapItem | undefined>>();
  for (const seat of seats) {
    if (!rowsMap.has(seat.row)) {
      rowsMap.set(seat.row, { A: undefined, B: undefined, C: undefined, D: undefined });
    }
    rowsMap.get(seat.row)![seat.column] = seat;
  }
  const rows = Array.from(rowsMap.entries()).sort((a, b) => a[0] - b[0]);

  const selectedSet = new Set(selectedSeats);
  const availableCount = seats.filter((s) => s.status === 'AVAILABLE').length;
  const availableWindows = seats.filter((s) => s.status === 'AVAILABLE' && s.position === 'WINDOW');

  const renderSeat = (seat: SeatMapItem | undefined) => {
    if (!seat) {
      return <div className="w-12 h-12 sm:w-14 sm:h-13" />;
    }

    const isSelected = selectedSet.has(seat.label);
    const isBooked = seat.status === 'BOOKED';
    const isHeld = seat.status === 'HELD';
    const isMine = seat.status === 'MINE';
    const isDisabled = isBooked || isHeld || isMine || (!isSelected && selectedSeats.length >= maxSelectable);

    let boxClasses =
      'bg-white border-2 border-emerald-400 text-slate-700 hover:border-blue-600 hover:bg-blue-50 hover:-translate-y-0.5 shadow-sm cursor-pointer';
    if (isSelected) {
      boxClasses =
        'bg-gradient-to-br from-blue-600 to-indigo-600 border-2 border-blue-700 text-white shadow-md shadow-blue-200 -translate-y-0.5 cursor-pointer';
    } else if (isBooked) {
      boxClasses =
        'bg-slate-200 border-2 border-slate-300 text-slate-400 cursor-not-allowed';
    } else if (isMine) {
      boxClasses =
        'bg-indigo-100 border-2 border-indigo-400 text-indigo-700 cursor-not-allowed';
    } else if (isHeld) {
      boxClasses =
        'bg-amber-100 border-2 border-amber-400 text-amber-700 cursor-not-allowed';
    } else if (selectedSeats.length >= maxSelectable) {
      boxClasses =
        'bg-slate-50 border-2 border-slate-200 text-slate-400 cursor-not-allowed opacity-70';
    }

    const titleText = isBooked
      ? `Seat ${seat.label} (${seat.position}) — Booked`
      : isMine
      ? `Seat ${seat.label} — Currently held by you`
      : isHeld
      ? `Seat ${seat.label} — On temporary 2-min hold`
      : `Seat ${seat.label} (${seat.position}) — ₹${priceInr}`;

    return (
      <button
        key={seat.label}
        type="button"
        disabled={isDisabled}
        onClick={() => onToggleSeat(seat.label)}
        title={titleText}
        aria-label={titleText}
        className={`relative w-12 h-12 sm:w-14 sm:h-13 rounded-xl flex flex-col items-center justify-center transition-all duration-150 select-none ${boxClasses}`}
      >
        {/* Seat headrest visual top lip */}
        <span
          className={`absolute top-1 left-2 right-2 h-1 rounded-full ${
            isSelected
              ? 'bg-white/50'
              : isBooked
              ? 'bg-slate-300'
              : isHeld
              ? 'bg-amber-300'
              : isMine
              ? 'bg-indigo-300'
              : 'bg-emerald-200'
          }`}
        />

        {/* Seat label + status icon */}
        <div className="mt-1 flex flex-col items-center leading-none">
          <span className="text-xs font-extrabold tracking-tight">{seat.label}</span>
          <span className="mt-0.5">
            {isSelected ? (
              <Check className="w-3 h-3 text-white" />
            ) : isBooked ? (
              <Lock className="w-2.5 h-2.5 text-slate-400" />
            ) : isHeld || isMine ? (
              <Clock className="w-2.5 h-2.5" />
            ) : (
              <span className="text-[9px] font-semibold text-emerald-600">
                {seat.position === 'WINDOW' ? 'WIN' : 'AIS'}
              </span>
            )}
          </span>
        </div>
      </button>
    );
  };

  return (
    <div>
      {/* ── Legend ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-100">
        <div className="flex flex-wrap gap-3 text-xs font-medium text-slate-600">
          <span className="flex items-center gap-1.5">
            <span className="w-4 h-4 rounded border-2 border-emerald-400 bg-white inline-block" />
            Available ({availableCount})
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-4 h-4 rounded border-2 border-blue-700 bg-blue-600 inline-block" />
            Selected ({selectedSeats.length})
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-4 h-4 rounded border-2 border-amber-400 bg-amber-100 inline-block" />
            Held
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-4 h-4 rounded border-2 border-slate-300 bg-slate-200 inline-block" />
            Booked
          </span>
          {seats.some((s) => s.status === 'MINE') && (
            <span className="flex items-center gap-1.5">
              <span className="w-4 h-4 rounded border-2 border-indigo-400 bg-indigo-100 inline-block" />
              Your Hold
            </span>
          )}
        </div>

        {/* Quick actions */}
        <div className="flex items-center gap-2">
          {availableWindows.length > 0 && selectedSeats.length < maxSelectable && (
            <button
              type="button"
              onClick={() => {
                const nextWin = availableWindows.find((w) => !selectedSet.has(w.label));
                if (nextWin) onToggleSeat(nextWin.label);
              }}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3" /> Pick Window Seat
            </button>
          )}
          {selectedSeats.length > 0 && onClearSelection && (
            <button
              type="button"
              onClick={onClearSelection}
              className="text-xs font-semibold text-slate-500 hover:text-red-600 px-2 py-1 rounded-lg hover:bg-red-50 transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* ── Bus Chassis ────────────────────────────────────────────────────── */}
      <div className="max-w-md mx-auto bg-slate-50 border-2 border-slate-200 rounded-3xl p-4 sm:p-5 shadow-inner">
        {/* Front windshield & cabin */}
        <div className="flex items-center justify-between bg-white border border-slate-200 rounded-2xl px-4 py-3 mb-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
            <DoorOpen className="w-4 h-4 text-blue-500" />
            Entry Door
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 bg-slate-100 px-2.5 py-0.5 rounded-full">
            Front Deck
          </span>
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
            <span>Driver</span>
            <div className="w-7 h-7 rounded-full bg-slate-800 text-white flex items-center justify-center">
              <Disc3 className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Column headers */}
        <div className="flex items-center justify-between px-1 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
          <div className="flex gap-2">
            <span className="w-12 sm:w-14 text-center">Win A</span>
            <span className="w-12 sm:w-14 text-center">Ais B</span>
          </div>
          <span className="w-8 text-center">Aisle</span>
          <div className="flex gap-2">
            <span className="w-12 sm:w-14 text-center">Ais C</span>
            <span className="w-12 sm:w-14 text-center">Win D</span>
          </div>
        </div>

        {/* Seat rows */}
        <div className="space-y-2.5">
          {rows.map(([rowNum, cols]) => (
            <div key={rowNum} className="flex items-center justify-between">
              <div className="flex gap-2">
                {renderSeat(cols.A)}
                {renderSeat(cols.B)}
              </div>

              {/* Aisle corridor */}
              <div className="w-8 flex items-center justify-center">
                <span className="text-[10px] font-bold text-slate-300 select-none">
                  {rowNum}
                </span>
              </div>

              <div className="flex gap-2">
                {renderSeat(cols.C)}
                {renderSeat(cols.D)}
              </div>
            </div>
          ))}
        </div>

        {/* Rear engine label */}
        <div className="mt-5 pt-3 border-t border-dashed border-slate-200 text-center">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Rear of Coach • {seats.length} Total Seats
          </span>
        </div>
      </div>

      {/* Availability / selection note */}
      <p className="mt-4 text-center text-xs text-slate-400">
        You can select up to <strong>{maxSelectable}</strong> seats per hold.
        {availableCount <= 5 && availableCount > 0 && (
          <span className="text-orange-600 font-semibold ml-1">
            Only {availableCount} seat{availableCount !== 1 ? 's' : ''} remaining!
          </span>
        )}
      </p>
    </div>
  );
}
