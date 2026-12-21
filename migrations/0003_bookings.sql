-- Buku booking: semua booking tercatat lintas sumber (WA, IG/DM, Google Maps,
-- telepon, walk-in, referral, recall) supaya alur tertutup tidak berhenti di "klik WA".

CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL,
  name TEXT NOT NULL,
  service TEXT NOT NULL,
  source TEXT NOT NULL,
  value INTEGER NOT NULL DEFAULT 0,
  booking_date TEXT NOT NULL,
  visit_date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'booked',
  note TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL DEFAULT 'ops'
);

CREATE INDEX IF NOT EXISTS idx_bookings_client ON bookings (client_id);
CREATE INDEX IF NOT EXISTS idx_bookings_visit ON bookings (visit_date);

-- Chat masuk via WhatsApp (agregat bulanan) untuk funnel klik -> chat -> booking -> hadir.
ALTER TABLE clients ADD COLUMN wa_chats INTEGER NOT NULL DEFAULT 0;
