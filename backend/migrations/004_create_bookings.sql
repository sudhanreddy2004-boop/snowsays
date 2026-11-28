-- Migration 004: Create bookings table
-- A booking is a confirmed hold. Each booking maps 1:1 to exactly one hold.
-- hold_id is UNIQUE: one hold can produce at most one booking.

CREATE TABLE IF NOT EXISTS bookings (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_id   UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  -- The hold that was confirmed to create this booking.
  -- UNIQUE ensures we can never accidentally double-book from the same hold.
  hold_id    UUID NOT NULL UNIQUE REFERENCES holds(id) ON DELETE RESTRICT,
  quantity   INTEGER NOT NULL CHECK (quantity > 0),
  status     VARCHAR(20) NOT NULL DEFAULT 'CONFIRMED'
               CHECK (status IN ('CONFIRMED', 'CANCELLED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Speed up "my bookings" page.
CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_event ON bookings(event_id);
-- Speed up availability calculation (only count CONFIRMED bookings).
CREATE INDEX IF NOT EXISTS idx_bookings_event_status
  ON bookings(event_id, status)
  WHERE status = 'CONFIRMED';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'bookings_updated_at'
  ) THEN
    CREATE TRIGGER bookings_updated_at
      BEFORE UPDATE ON bookings
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;
