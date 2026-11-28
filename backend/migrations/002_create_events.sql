-- Migration 002: Create events table
-- Each event belongs to one organizer.
-- Capacity must always be a positive integer.

CREATE TABLE IF NOT EXISTS events (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  -- The organizer who created this event.
  organizer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name         VARCHAR(255) NOT NULL,
  description  TEXT,
  location     VARCHAR(500) NOT NULL,
  event_date   TIMESTAMPTZ NOT NULL,
  -- Capacity must be at least 1 seat.
  capacity     INTEGER NOT NULL CHECK (capacity > 0),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for filtering events by organizer.
CREATE INDEX IF NOT EXISTS idx_events_organizer ON events(organizer_id);
-- Index for ordering events by date.
CREATE INDEX IF NOT EXISTS idx_events_date ON events(event_date);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'events_updated_at'
  ) THEN
    CREATE TRIGGER events_updated_at
      BEFORE UPDATE ON events
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;
