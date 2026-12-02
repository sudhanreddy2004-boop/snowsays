-- Migration 006: Add real-world bus trip details and seat-level selection
-- Keeps all existing event/hold/booking columns compatible while enabling:
--   1. Bus route metadata (origin, destination, bus_type, boarding/dropping, fare)
--   2. Exact seat_numbers array on holds and bookings (e.g. {'1A', '1B'})

ALTER TABLE events
  ADD COLUMN IF NOT EXISTS category         VARCHAR(30)  NOT NULL DEFAULT 'BUS',
  ADD COLUMN IF NOT EXISTS origin_city      VARCHAR(120),
  ADD COLUMN IF NOT EXISTS destination_city VARCHAR(120),
  ADD COLUMN IF NOT EXISTS bus_type         VARCHAR(120),
  ADD COLUMN IF NOT EXISTS boarding_point   VARCHAR(255),
  ADD COLUMN IF NOT EXISTS dropping_point   VARCHAR(255),
  ADD COLUMN IF NOT EXISTS price_inr        INTEGER      NOT NULL DEFAULT 499 CHECK (price_inr >= 0);

ALTER TABLE holds
  ADD COLUMN IF NOT EXISTS seat_numbers TEXT[];

ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS seat_numbers TEXT[];
