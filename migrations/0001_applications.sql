-- Socios Bonsai (/socios) and Bonsai Portfolio (/portfolio) applications. One row per application.
-- Browse: Cloudflare dashboard → Storage & Databases → D1 → socios. Query: npx wrangler d1 execute socios --remote --command "SELECT ...".
CREATE TABLE IF NOT EXISTS applications (
  id          TEXT PRIMARY KEY,            -- short id shown on the success screen and in the alert
  created_at  TEXT NOT NULL,               -- ISO 8601, UTC
  program     TEXT NOT NULL,               -- 'socios-mx' | 'portfolio-us'
  lang        TEXT NOT NULL,               -- 'es' | 'en'
  variant     TEXT,                        -- ad variant (?v=)
  business    TEXT,                        -- business name
  giro        TEXT,                        -- business type key
  giro_other  TEXT,
  years       TEXT,
  locations   INTEGER,
  revenue     TEXT,                        -- band key (monthly MXN for es, yearly USD for en)
  channels    TEXT,                        -- comma-separated keys
  pains       TEXT,                        -- comma-separated keys
  name        TEXT,
  phone       TEXT,
  email       TEXT,
  wants_30d   INTEGER NOT NULL DEFAULT 1,
  utm_source  TEXT, utm_medium TEXT, utm_campaign TEXT, utm_content TEXT,
  status      TEXT NOT NULL DEFAULT 'new', -- new | contacted | call | measuring | proposal | partner | declined | test
  notes       TEXT
);
CREATE INDEX IF NOT EXISTS applications_created ON applications (created_at);
CREATE INDEX IF NOT EXISTS applications_status ON applications (status);
