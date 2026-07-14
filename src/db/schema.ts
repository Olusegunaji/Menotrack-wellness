export const DB_NAME = 'menotrack.db';

// All data lives only in this on-device SQLite database. Nothing is transmitted anywhere.
export const SCHEMA_SQL = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS symptom_logs (
  id TEXT PRIMARY KEY NOT NULL,
  symptom_key TEXT NOT NULL,
  severity INTEGER NOT NULL CHECK (severity BETWEEN 1 AND 5),
  logged_at TEXT NOT NULL,
  notes TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_symptom_logs_logged_at ON symptom_logs (logged_at);
CREATE INDEX IF NOT EXISTS idx_symptom_logs_symptom_key ON symptom_logs (symptom_key);

CREATE TABLE IF NOT EXISTS cycle_logs (
  id TEXT PRIMARY KEY NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT,
  flow_notes TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_cycle_logs_start_date ON cycle_logs (start_date);

CREATE TABLE IF NOT EXISTS medications (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  dose TEXT,
  schedule_times TEXT NOT NULL DEFAULT '[]',
  active INTEGER NOT NULL DEFAULT 1,
  notification_ids TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS medication_logs (
  id TEXT PRIMARY KEY NOT NULL,
  medication_id TEXT NOT NULL REFERENCES medications (id) ON DELETE CASCADE,
  taken_at TEXT NOT NULL,
  scheduled_time TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_medication_logs_taken_at ON medication_logs (taken_at);
CREATE INDEX IF NOT EXISTS idx_medication_logs_medication_id ON medication_logs (medication_id);

CREATE TABLE IF NOT EXISTS sleep_logs (
  id TEXT PRIMARY KEY NOT NULL,
  date TEXT NOT NULL,
  hours_slept REAL,
  quality INTEGER CHECK (quality BETWEEN 1 AND 5),
  night_sweat_wakeups INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_sleep_logs_date ON sleep_logs (date);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT
);
`;
