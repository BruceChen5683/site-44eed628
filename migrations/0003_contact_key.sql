ALTER TABLE contact_limits ADD COLUMN id TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS contact_id ON contact_limits(id);
