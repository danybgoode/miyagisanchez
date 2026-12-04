-- After applying (2026-12): Daniel reads every application on its review page (/r/<id>, src/pages/r/[id].astro) and
-- decides. Only an "invite" starts the email sequence (src/lib/sequence.ts); nothing is ever sent without that click.
ALTER TABLE applications ADD COLUMN decision       TEXT;   -- invite | decline | hold; NULL = not read yet
ALTER TABLE applications ADD COLUMN decided_at     TEXT;
ALTER TABLE applications ADD COLUMN decline_reason TEXT;   -- country | not_selling | fit | other (src/lib/sequence.ts REASONS)
ALTER TABLE applications ADD COLUMN replied_at     TEXT;   -- they answered an email from daniel@ (the Email Worker) or Daniel marked it
ALTER TABLE applications ADD COLUMN booked_at      TEXT;   -- a call was booked (Cal.com webhook or by hand on the review page)
ALTER TABLE applications ADD COLUMN call_at        TEXT;   -- when the call is, UTC
-- status gains 'hold' (read, not now). The pipeline: new | contacted | call | measuring | proposal | partner | declined | hold | test

-- One row per message in an applicant's sequence. The Worker's cron sends what is due (every 10 minutes); a reply, a
-- booking or a decision cancels what is still scheduled. data = what the template needs that the application doesn't
-- hold (the personal line, the call times, the decline reason), so the email is rendered when it is sent.
CREATE TABLE IF NOT EXISTS messages (
  id             TEXT PRIMARY KEY,              -- <application>.<step>
  application_id TEXT NOT NULL,
  step           TEXT NOT NULL,                 -- e1 | e1b | wa | e2 | e2b | d1
  channel        TEXT NOT NULL,                 -- email | task (a Telegram tap-to-send for Daniel)
  send_at        TEXT NOT NULL,                 -- UTC
  status         TEXT NOT NULL DEFAULT 'scheduled',   -- scheduled | sent | cancelled | failed
  data           TEXT,
  attempts       INTEGER NOT NULL DEFAULT 0,
  provider_id    TEXT,                          -- Resend's id
  sent_at        TEXT,
  error          TEXT,
  created_at     TEXT NOT NULL,
  UNIQUE (application_id, step)
);
CREATE INDEX IF NOT EXISTS messages_due ON messages (status, send_at);
