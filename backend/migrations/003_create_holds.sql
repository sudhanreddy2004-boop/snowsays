-- Migration 003: Create holds table
-- A hold temporarily reserves seats for a user (default 2-minute TTL).
-- Status transitions: ACTIVE → CONFIRMED (on booking) | CANCELLED | EXPIRED

CREATE TABLE IF NOT EXISTS holds (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_id   UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  -- Quantity must be at least 1 seat.
  quantity   INTEGER NOT NULL CHECK (quantity > 0),
  -- Status drives all inventory calculations.
  -- Only ACTIVE holds (not yet expired) count against available seats.
  status     VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
               CHECK (status IN ('ACTIVE', 'CONFIRMED', 'CANCELLED', 'EXPIRED')),
  -- The server-side expiry timestamp.
  -- The frontend timer is decorative; the server always uses this column.
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Speed up expiry job: find all ACTIVE holds whose time has passed.
CREATE INDEX IF NOT EXISTS idx_holds_expiry
  ON holds(status, expires_at)
  WHERE status = 'ACTIVE';

-- Speed up "my holds" page.
CREATE INDEX IF NOT EXISTS idx_holds_user ON holds(user_id);
CREATE INDEX IF NOT EXISTS idx_holds_event ON holds(event_id);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'holds_updated_at'
  ) THEN
    CREATE TRIGGER holds_updated_at
      BEFORE UPDATE ON holds
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;
