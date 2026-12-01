-- Research view v2: search terms work for a name, a domain or an @handle; phone_code included.
DROP VIEW IF EXISTS applications_research;
CREATE VIEW applications_research AS
SELECT
  id, created_at, status, program, lang,
  business, website, instagram,
  giro || COALESCE(' (' || giro_other || ')', '') AS business_type,
  years, locations, revenue, channels, pains, wants_30d,
  name, phone, phone_code, email,
  TRIM(COALESCE(city, '') || ', ' || COALESCE(region, '') || ', ' || COALESCE(country, ''), ', ') AS location,
  'https://www.google.com/maps/search/?api=1&query=' || REPLACE(TRIM(REPLACE(REPLACE(COALESCE(business, ''), '@', ''), 'https://', '') || ' ' || COALESCE(city, '')), ' ', '+') AS maps_search,
  'https://www.google.com/search?q=' || REPLACE(TRIM(REPLACE(REPLACE(COALESCE(business, ''), '@', ''), 'https://', '') || ' ' || COALESCE(city, '')), ' ', '+') AS web_search,
  CASE WHEN phone IS NOT NULL THEN 'https://wa.me/' || REPLACE(phone, '+', '') END AS whatsapp,
  device, timezone, browser_lang, referrer, landing, variant,
  utm_source, utm_campaign, utm_content, form_secs, notes
FROM applications;
