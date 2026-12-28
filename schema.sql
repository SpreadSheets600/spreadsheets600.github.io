/* body is NULL once a note is deleted */
CREATE TABLE IF NOT EXISTS entries (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL,
  login TEXT NOT NULL,
  body TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS entries_by_user ON entries (user_id, created_at);
