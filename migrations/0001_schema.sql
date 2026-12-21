-- Skema D1 untuk Diurus (SQLite). Dibuat manual, cocok dengan src/lib/schema.ts.

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  client_id TEXT,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions (user_id);

CREATE TABLE IF NOT EXISTS clients (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  vertical TEXT NOT NULL,
  city TEXT NOT NULL,
  tier TEXT NOT NULL,
  stage TEXT NOT NULL,
  health TEXT NOT NULL,
  mrr INTEGER NOT NULL DEFAULT 0,
  since TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  contact_role TEXT NOT NULL,
  branches INTEGER NOT NULL DEFAULT 1,
  patients INTEGER NOT NULL DEFAULT 0,
  tone TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  content_published INTEGER NOT NULL DEFAULT 0,
  content_target INTEGER NOT NULL DEFAULT 0,
  new_reviews INTEGER NOT NULL DEFAULT 0,
  rating REAL NOT NULL DEFAULT 0,
  wa_clicks INTEGER NOT NULL DEFAULT 0,
  recall_booked INTEGER NOT NULL DEFAULT 0,
  recall_attended INTEGER NOT NULL DEFAULT 0,
  recovered INTEGER NOT NULL DEFAULT 0,
  ala INTEGER NOT NULL DEFAULT 0,
  recall_due INTEGER NOT NULL DEFAULT 0,
  recall_contacted INTEGER NOT NULL DEFAULT 0,
  recall_replied INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS content_items (
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL,
  title TEXT NOT NULL,
  pillar TEXT NOT NULL,
  format TEXT NOT NULL,
  channels TEXT NOT NULL,
  status TEXT NOT NULL,
  date TEXT NOT NULL,
  caption TEXT NOT NULL,
  compliance TEXT NOT NULL DEFAULT 'ok',
  raw_video INTEGER NOT NULL DEFAULT 0,
  feedback TEXT,
  reminded INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_content_client ON content_items (client_id);
CREATE INDEX IF NOT EXISTS idx_content_status ON content_items (status);

CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL,
  author TEXT NOT NULL,
  rating INTEGER NOT NULL,
  date TEXT NOT NULL,
  text TEXT NOT NULL,
  replied INTEGER NOT NULL DEFAULT 0,
  draft_reply TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_reviews_client ON reviews (client_id);

CREATE TABLE IF NOT EXISTS recall_patients (
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL,
  name TEXT NOT NULL,
  treatment TEXT NOT NULL,
  last_visit TEXT NOT NULL,
  due_date TEXT NOT NULL,
  status TEXT NOT NULL,
  value INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_patients_client ON recall_patients (client_id);

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  client_id TEXT,
  due TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 0,
  priority TEXT NOT NULL DEFAULT 'normal'
);

CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  clinic TEXT NOT NULL,
  vertical TEXT NOT NULL,
  city TEXT NOT NULL,
  score INTEGER NOT NULL DEFAULT 0,
  leak INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Baru masuk',
  date TEXT NOT NULL,
  contact_wa TEXT NOT NULL DEFAULT '',
  detail TEXT NOT NULL DEFAULT '{}'
);
