-- Research fields (2026-12-01): what we need to find and size an applicant quickly.
ALTER TABLE applications ADD COLUMN website     TEXT;   -- normalized https:// URL when the business field was a site or domain
ALTER TABLE applications ADD COLUMN instagram   TEXT;   -- https://instagram.com/<handle> when they typed @handle
ALTER TABLE applications ADD COLUMN phone_code  TEXT;   -- country code picked in the form (52, 1, ...); phone is stored as +E.164
ALTER TABLE applications ADD COLUMN country     TEXT;   -- from Cloudflare's network (request.cf), never the IP
ALTER TABLE applications ADD COLUMN region      TEXT;
ALTER TABLE applications ADD COLUMN city        TEXT;
ALTER TABLE applications ADD COLUMN timezone    TEXT;   -- the browser's timezone
ALTER TABLE applications ADD COLUMN browser_lang TEXT;
ALTER TABLE applications ADD COLUMN device      TEXT;   -- mobile | desktop | tablet, plus OS
ALTER TABLE applications ADD COLUMN referrer    TEXT;
ALTER TABLE applications ADD COLUMN landing     TEXT;   -- path + query they arrived on (ad variant and utms)
ALTER TABLE applications ADD COLUMN form_secs   INTEGER;-- seconds from page load to submit

-- One row per application, ready to research: who, what, where, how to find them, how to reach them.
CREATE VIEW IF NOT EXISTS applications_research AS
SELECT
  id, created_at, status, program, lang,
  business, website, instagram,
  giro || COALESCE(' (' || giro_other || ')', '') AS business_type,
  years, locations, revenue, channels, pains, wants_30d,
  name, phone, email,
  TRIM(COALESCE(city, '') || ', ' || COALESCE(region, '') || ', ' || COALESCE(country, ''), ', ') AS location,
  'https://www.google.com/maps/search/?api=1&query=' || REPLACE(TRIM(COALESCE(business, '') || ' ' || COALESCE(city, '')), ' ', '+') AS maps_search,
  'https://www.google.com/search?q=' || REPLACE(TRIM(COALESCE(business, '') || ' ' || COALESCE(city, '')), ' ', '+') AS web_search,
  CASE WHEN phone IS NOT NULL THEN 'https://wa.me/' || REPLACE(phone, '+', '') END AS whatsapp,
  device, timezone, browser_lang, referrer, landing, variant,
  utm_source, utm_campaign, utm_content, form_secs, notes
FROM applications;
