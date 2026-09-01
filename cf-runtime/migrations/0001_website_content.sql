CREATE TABLE website_content_documents (
  slot TEXT PRIMARY KEY CHECK (slot IN ('current', 'previous')),
  revision INTEGER NOT NULL DEFAULT 0,
  version INTEGER NOT NULL CHECK (version = 1),
  updated_at TEXT NOT NULL,
  updated_by_id INTEGER,
  updated_by_username TEXT,
  pages_json TEXT NOT NULL
);

CREATE TRIGGER website_content_retain_previous
BEFORE UPDATE ON website_content_documents
WHEN OLD.slot = 'current'
BEGIN
  INSERT INTO website_content_documents (
    slot,
    revision,
    version,
    updated_at,
    updated_by_id,
    updated_by_username,
    pages_json
  ) VALUES (
    'previous',
    OLD.revision,
    OLD.version,
    OLD.updated_at,
    OLD.updated_by_id,
    OLD.updated_by_username,
    OLD.pages_json
  )
  ON CONFLICT(slot) DO UPDATE SET
    revision = excluded.revision,
    version = excluded.version,
    updated_at = excluded.updated_at,
    updated_by_id = excluded.updated_by_id,
    updated_by_username = excluded.updated_by_username,
    pages_json = excluded.pages_json;
END;
