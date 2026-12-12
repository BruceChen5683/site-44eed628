CREATE TABLE IF NOT EXISTS event_limits(bucket TEXT PRIMARY KEY, minute INTEGER NOT NULL, hits INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS event_limits_time ON event_limits(minute);
CREATE INDEX IF NOT EXISTS events_by_date ON shipsite_events(occurred_at);
