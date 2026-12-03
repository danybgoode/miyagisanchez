-- Applications v2 (2026-12): industry first, no account created by applying, reminders, and which hero they saw.
ALTER TABLE applications ADD COLUMN sector    TEXT;   -- food | health | retail | service | dist | tech | pro | agency | other (src/data/bank.ts); NULL on older rows
ALTER TABLE applications ADD COLUMN know      TEXT;   -- comma-separated: what they'd like to know every Monday
ALTER TABLE applications ADD COLUMN keeper    TEXT;   -- who keeps the books today
ALTER TABLE applications ADD COLUMN hero      TEXT;   -- poster | places (Golden Frijoles experiment on socios.five_places_enabled)
ALTER TABLE applications ADD COLUMN nudge1_at TEXT;   -- day-3 and day-7 reminders to create their tally (src/lib/tally.ts)
ALTER TABLE applications ADD COLUMN nudge2_at TEXT;
-- tally_status: created (has a tally) | applied (tally holds the application, no account yet) | pending (tally was slow or down: retried)
--               | no_reminders (they opted out or already have a tally)
DROP VIEW IF EXISTS applications_research;
CREATE VIEW applications_research AS
SELECT
  id, created_at, status, program, lang,
  business, website, instagram, sector,
  giro || COALESCE(' (' || giro_other || ')', '') AS business_type,
  years AS stage, locations, revenue, channels, pains, know, keeper, wants_30d,
  name, phone, phone_code, email,
  TRIM(COALESCE(city, '') || ', ' || COALESCE(region, '') || ', ' || COALESCE(country, ''), ', ') AS location,
  'https://www.google.com/maps/search/?api=1&query=' || REPLACE(TRIM(REPLACE(REPLACE(COALESCE(business, ''), '@', ''), 'https://', '') || ' ' || COALESCE(city, '')), ' ', '+') AS maps_search,
  'https://www.google.com/search?q=' || REPLACE(TRIM(REPLACE(REPLACE(COALESCE(business, ''), '@', ''), 'https://', '') || ' ' || COALESCE(city, '')), ' ', '+') AS web_search,
  CASE WHEN phone IS NOT NULL THEN 'https://wa.me/' || REPLACE(phone, '+', '') END AS whatsapp,
  device, timezone, browser_lang, referrer, landing, variant, hero, tenant, tally_status, nudge1_at, nudge2_at,
  utm_source, utm_campaign, utm_content, form_secs, notes
FROM applications;
