-- Get your tally (2026-12-02): the new form steps and the tenant tally created for each application.
ALTER TABLE applications ADD COLUMN tools        TEXT;    -- comma-separated tool keys (whatsapp, gbp, mp, libreta…)
ALTER TABLE applications ADD COLUMN giro_q       TEXT;    -- the giro's own question (tables, kilos a day, quotes a month…)
ALTER TABLE applications ADD COLUMN money        TEXT;    -- JSON {sueldo, meta, fijos}: optional, only we see it
ALTER TABLE applications ADD COLUMN wa_optin     INTEGER; -- 1 = send the tally and the 8 pm summary by WhatsApp
ALTER TABLE applications ADD COLUMN tenant       TEXT;    -- tally tenant id (tally.despachobonsai.com/t/<tenant>)
ALTER TABLE applications ADD COLUMN tally_status TEXT;    -- created | pending (tally was slow or down; re-send with `tally tenants link`)
