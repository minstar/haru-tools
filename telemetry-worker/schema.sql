-- Haru Tools ($0 Cloudflare D1 SQLite Telemetry Schema)
-- Stores anonymized aggregate visitor/agent beacons & server-side headless bot crawls (zero PII, zero input numbers, zero cookies)

CREATE TABLE IF NOT EXISTS client_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ts TEXT NOT NULL,
  day TEXT NOT NULL,
  event_type TEXT NOT NULL,
  slug TEXT NOT NULL,
  surface TEXT NOT NULL,
  lang TEXT NOT NULL,
  channel TEXT NOT NULL,
  source_name TEXT NOT NULL,
  has_compare INTEGER NOT NULL DEFAULT 0,
  param_count INTEGER NOT NULL DEFAULT 0,
  param_keys TEXT NOT NULL DEFAULT '',
  is_webdriver INTEGER NOT NULL DEFAULT 0,
  country TEXT NOT NULL DEFAULT 'XX',
  ip_hash TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_client_events_day ON client_events(day);
CREATE INDEX IF NOT EXISTS idx_client_events_channel ON client_events(day, channel);
CREATE INDEX IF NOT EXISTS idx_client_events_slug ON client_events(day, slug);
CREATE INDEX IF NOT EXISTS idx_client_events_ip ON client_events(day, ip_hash);

CREATE TABLE IF NOT EXISTS telemetry_meta (
  k TEXT PRIMARY KEY,
  v TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS bot_hits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ts TEXT NOT NULL,
  day TEXT NOT NULL,
  bot_family TEXT NOT NULL,
  bot_name TEXT NOT NULL,
  path TEXT NOT NULL,
  surface_type TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'XX'
);

CREATE INDEX IF NOT EXISTS idx_bot_hits_day ON bot_hits(day);
CREATE INDEX IF NOT EXISTS idx_bot_hits_bot ON bot_hits(day, bot_name);
