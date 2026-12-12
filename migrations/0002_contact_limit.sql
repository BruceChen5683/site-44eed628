CREATE TABLE IF NOT EXISTS contact_limits (sender TEXT, fingerprint TEXT, sent INTEGER);
CREATE INDEX IF NOT EXISTS sender_times ON contact_limits(sender,sent);
