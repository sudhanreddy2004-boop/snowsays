/**
 * seatMap.ts — Deterministic coach seat layout generator.
 *
 * Uses a standard 2+2 intercity bus configuration:
 *   Row 1: 1A (Window)  1B (Aisle)  | AISLE |  1C (Aisle)  1D (Window)
 *   Row 2: 2A (Window)  2B (Aisle)  | AISLE |  2C (Aisle)  2D (Window)
 *   ...
 *
 * Works for any positive capacity (e.g. 1, 24, 32, 36, 40, 100).
 */

export interface SeatDefinition {
  label: string;
  row: number;
  column: 'A' | 'B' | 'C' | 'D';
  position: 'WINDOW' | 'AISLE';
}

const COLUMNS: Array<'A' | 'B' | 'C' | 'D'> = ['A', 'B', 'C', 'D'];

export function generateSeatLayout(capacity: number): SeatDefinition[] {
  const seats: SeatDefinition[] = [];
  for (let i = 0; i < capacity; i++) {
    const row = Math.floor(i / 4) + 1;
    const column = COLUMNS[i % 4];
    const position = column === 'A' || column === 'D' ? 'WINDOW' : 'AISLE';
    seats.push({
      label: `${row}${column}`,
      row,
      column,
      position,
    });
  }
  return seats;
}

export function generateSeatLabels(capacity: number): string[] {
  return generateSeatLayout(capacity).map((s) => s.label);
}
