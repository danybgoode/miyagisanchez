// The landing ↔ tally link. Used by /api/apply (right after an application is saved) and by the Worker's cron
// (src/worker.ts), which re-posts whatever reached D1 but not tally (tally_status = 'pending') and asks tally for the two
// reminders an applicant without a tally gets. /tally sign-ups create a tally; applications never do (tally/api/claim.py).

export type TallyApp = {
  id: string; lang: 'es' | 'en'; giro: string; negocio: string; nombre: string; phone: string; email: string;
  city: string; country: string; website: string; instagram: string; wa_optin: boolean;
  canales: string[]; dolor: string[]; tools: string[]; giro_q: string; anos: string; sucursales: number; ventas: string;
  money: { sueldo: string; meta: number; fijos: number };
  program: string; sector: string; know: string[]; keeper: string;
};
export type Claim = { ok: boolean; claim?: string; claimed?: boolean; receipt?: boolean; error?: string };
export type Tally = { ok: boolean; tenant?: string; link?: string; google?: boolean; created?: boolean; error?: string };
export type TallyEnv = { TALLY_TENANTS_KEY?: string; TALLY_URL?: string; TELEGRAM_REPORTS_BOT_TOKEN?: string; TELEGRAM_REPORTS_CHAT_ID?: string };

export const TALLY = 'https://tally.despachobonsai.com';
const WELCOME = {
  es: (name: string, biz: string, link: string) => `¡Hola ${name}! Este es tu tally${biz ? ` de ${biz}` : ''} 👇\n${link}\n\nAhí ves tus números. Los cuadros vacíos te dicen qué conectar. Cada noche a las 8 te mando tu resumen por aquí. Si no lo quieres, contesta BAJA.`,
  en: (name: string, biz: string, link: string) => `Hi ${name}! Here's your tally${biz ? ` for ${biz}` : ''} 👇\n${link}\n\nYour numbers live there; empty tiles tell you what to connect. I'll text you a summary every night at 8. Reply STOP anytime.`,
};

async function post<T extends { ok: boolean; error?: string }>(e: TallyEnv, path: string, body: object): Promise<T> {
  if (!e.TALLY_TENANTS_KEY) return { ok: false, error: 'TALLY_TENANTS_KEY not set' } as T;
  try {
    const r = await fetch(`${e.TALLY_URL || TALLY}${path}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Tally-Key': e.TALLY_TENANTS_KEY }, body: JSON.stringify(body), signal: AbortSignal.timeout(9000),
    });
    const j = await r.json().catch(() => ({})) as T;
    return r.ok ? j : { ok: false, error: `tally ${r.status} ${j.error ?? ''}`.trim() } as T;
  } catch (err) {
    return { ok: false, error: String(err).slice(0, 120) } as T;
  }
}

const payload = (a: TallyApp) => ({
  application: a.id, program: a.program, lang: a.lang, giro: a.sector || a.giro, business: a.negocio, name: a.nombre, phone: a.phone, email: a.email,
  city: a.city, country: a.country, website: a.website || a.instagram, wa_optin: a.wa_optin, email_optin: !!a.email,
  answers: { channels: a.canales, pains: a.dolor, tools: a.tools, giro_q: a.giro_q, years: a.anos, locations: a.sucursales, revenue: a.ventas, money: a.money, sector: a.sector, know: a.know, keeper: a.keeper },
});

export async function createTenant(e: TallyEnv, a: TallyApp): Promise<Tally> {
  const j = await post<Tally>(e, '/api/tenants', payload(a));
  return j.ok && !j.link ? { ok: false, error: 'no link' } : j;
}

/** Hands an application to tally: it emails the receipt (when there is an email) and answers with the link to create a tally from it. */
export async function postApplication(e: TallyEnv, a: TallyApp): Promise<Claim> {
  const j = await post<Claim>(e, '/api/applications', payload(a));
  return j.ok && !j.claim ? { ok: false, error: 'no link' } : j;
}

/** Telegram: how the receipt went. With only a WhatsApp number, the receipt and the link are one tap away for Daniel. */
export function claimLines(a: TallyApp, c: Claim): string[] {
  if (!c.ok) return [`📄 comprobante: pendiente (${c.error ?? '?'}). Se reintenta solo cada 10 minutos.`];
  if (a.email) return ['📄 Comprobante enviado a su correo, con el enlace para crear su tally'];
  const digits = a.phone.replace(/\D/g, ''), first = a.nombre.trim().split(' ')[0] || '', num = `#${a.id.toUpperCase()}`;
  const text = a.lang === 'en' ? `Hi ${first}! We got your application ${num} for ${a.negocio}. If you’d like your business’s tally meanwhile, it’s free and optional:\n${c.claim}`
    : `¡Hola ${first}! Recibimos tu aplicación ${num} de ${a.negocio}. Si mientras quieres el tally de tu negocio, es gratis y opcional:\n${c.claim}`;
  return digits ? [`✉️ Comprobante (toca y envía): https://wa.me/${digits}?text=${encodeURIComponent(text)}`] : [];
}

/** Lines for the Telegram alert: the owner-view link, Google found or not, and the tap-to-send WhatsApp welcome. */
export function tallyLines(a: TallyApp, t: Tally): string[] {
  if (!t.ok || !t.tenant) return [`🌱 tally: pendiente (${t.error ?? '?'}). Se reintenta solo cada 10 minutos.`];
  const out = [`🌱 tally: ${TALLY}/t/${t.tenant}${t.google ? ' · Google ✓' : ' · Google ✗'}`];
  const digits = a.phone.replace(/\D/g, '');
  if (a.wa_optin && digits && t.link) {
    const first = a.nombre.trim().split(' ')[0] || '';
    const who = a.negocio.replace(/^@/, '').replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
    out.push(`✉️ Bienvenida (toca y envía): https://wa.me/${digits}?text=${encodeURIComponent(WELCOME[a.lang](first, who, t.link))}`);
  }
  return out;
}

type Row = Record<string, unknown>;
type D1Read = { prepare(q: string): { bind(...v: unknown[]): { all(): Promise<{ results?: Row[] }>; run(): Promise<unknown> } } };

/** An application row from D1 back into the shape createTenant takes. */
export function appFromRow(r: Row): TallyApp {
  const s = (v: unknown) => (v == null ? '' : String(v));
  const arr = (v: unknown) => s(v).split(',').map(x => x.trim()).filter(Boolean);
  let money = { sueldo: '', meta: 0, fijos: 0 };
  try { money = { ...money, ...JSON.parse(s(r.money) || '{}') }; } catch { /* keep the default */ }
  return {
    id: s(r.id), lang: s(r.lang) === 'en' ? 'en' : 'es', giro: s(r.giro), negocio: s(r.business), nombre: s(r.name), phone: s(r.phone),
    email: s(r.email), city: s(r.city), country: s(r.country), website: s(r.website), instagram: s(r.instagram), wa_optin: Number(r.wa_optin) === 1,
    canales: arr(r.channels), dolor: arr(r.pains), tools: arr(r.tools), giro_q: s(r.giro_q), anos: s(r.years),
    sucursales: Number(r.locations) || 1, ventas: s(r.revenue), money, program: s(r.program), sector: s(r.sector), know: arr(r.know), keeper: s(r.keeper),
  };
}

/** Re-post up to 10 pending applications from the last 7 days; tell Daniel on Telegram about each one recovered. */
export async function retryPending(e: TallyEnv & { DB?: D1Read }): Promise<{ tried: number; recovered: number }> {
  if (!e.DB || !e.TALLY_TENANTS_KEY) return { tried: 0, recovered: 0 };
  const since = new Date(Date.now() - 7 * 86400_000).toISOString();
  const { results = [] } = await e.DB.prepare(
    "SELECT * FROM applications WHERE tally_status = 'pending' AND created_at >= ? AND status != 'test' ORDER BY created_at LIMIT 10",
  ).bind(since).all();
  let recovered = 0;
  for (const row of results) {
    const a = appFromRow(row);
    const c = a.sector ? await postApplication(e, a) : undefined;                  // an application: no account
    const t: Tally = c ? { ok: c.ok } : await createTenant(e, a);
    if (!t.ok) continue;
    recovered++;
    await e.DB.prepare('UPDATE applications SET tenant = ?, tally_status = ? WHERE id = ?').bind(t.tenant ?? null, c ? 'applied' : 'created', a.id).run();
    if (e.TELEGRAM_REPORTS_BOT_TOKEN && e.TELEGRAM_REPORTS_CHAT_ID) {
      const text = [`🌱 Despacho Bonsai · tally recuperado · ${a.negocio || a.id}`, `${a.nombre} · ${a.phone || a.email || '—'}`, ...(c ? claimLines(a, c) : tallyLines(a, t))].join('\n');
      await fetch(`https://api.telegram.org/bot${e.TELEGRAM_REPORTS_BOT_TOKEN}/sendMessage`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: e.TELEGRAM_REPORTS_CHAT_ID, text, disable_web_page_preview: true }),
      }).catch(() => undefined);
    }
  }
  return { tried: results.length, recovered };
}

const DAY = 86400_000;
/** The reminders to create a tally: day 3 and day 7 after applying, 10:00–18:00 in Mexico City, only while the application is
 *  open and nobody turned it into a tally. tally has the last word (opted out, already has one) and sends the email. */
export async function remind(e: TallyEnv & { DB?: D1Read }, now = Date.now()): Promise<{ asked: number; sent: number }> {
  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Mexico_City', hour: '2-digit', hour12: false }).format(now));
  if (!e.DB || !e.TALLY_TENANTS_KEY || hour < 10 || hour >= 18) return { asked: 0, sent: 0 };
  const ago = (d: number) => new Date(now - d * DAY).toISOString();
  const { results = [] } = await e.DB.prepare(
    `SELECT id, nudge1_at FROM applications WHERE tally_status = 'applied' AND sector IS NOT NULL AND email IS NOT NULL AND status IN ('new', 'contacted', 'call')
       AND nudge2_at IS NULL AND created_at >= ? AND ((nudge1_at IS NULL AND created_at <= ?) OR (nudge1_at <= ? AND created_at <= ?)) ORDER BY created_at LIMIT 20`,
  ).bind(ago(30), ago(3), ago(3), ago(7)).all();
  let sent = 0;
  for (const row of results) {
    const n = row.nudge1_at ? 2 : 1;
    const r = await post<{ ok: boolean; state?: string; error?: string }>(e, '/api/applications/nudge', { application: row.id, n });
    if (!r.ok) { console.error('reminder:', r.error ?? r.state); continue; }           // tried again in 10 minutes
    if (r.state === 'sent') { sent++; await e.DB.prepare(`UPDATE applications SET nudge${n}_at = ? WHERE id = ?`).bind(new Date(now).toISOString(), row.id).run(); }
    else await e.DB.prepare('UPDATE applications SET tenant = ?, tally_status = ? WHERE id = ?').bind(r.state === 'claimed' ? row.id : null, r.state === 'claimed' ? 'created' : 'no_reminders', row.id).run();
  }
  return { asked: results.length, sent };
}

/** Claims, as tally sees them. An applicant who turns the application into a tally does it on tally, which doesn't tell
 *  us: until 2026-12 D1 only learned it on the day-3 reminder check, and never for an applicant with no email. Every
 *  10 minutes, ask tally about the open applications of the last 180 days (the claim link's life) and copy what changed. */
export async function syncClaims(e: TallyEnv & { DB?: D1Read }, now = Date.now()): Promise<{ asked: number; claimed: number }> {
  if (!e.DB || !e.TALLY_TENANTS_KEY) return { asked: 0, claimed: 0 };
  const { results = [] } = await e.DB.prepare(
    "SELECT id FROM applications WHERE tally_status = 'applied' AND sector IS NOT NULL AND status != 'test' AND created_at >= ? ORDER BY created_at DESC LIMIT 100",
  ).bind(new Date(now - 180 * DAY).toISOString()).all();
  if (!results.length) return { asked: 0, claimed: 0 };
  const r = await post<{ ok: boolean; states?: Record<string, string>; error?: string }>(e, '/api/applications/state', { applications: results.map(x => String(x.id)) });
  if (!r.ok || !r.states) { console.error('claim sync:', r.error ?? 'no states'); return { asked: results.length, claimed: 0 }; }
  let claimed = 0;
  for (const [id, st] of Object.entries(r.states)) {
    if (st !== 'active' && st !== 'paused') continue;
    await e.DB.prepare("UPDATE applications SET tenant = ?, tally_status = 'created' WHERE id = ? AND tally_status = 'applied'").bind(id, id).run();
    claimed++;
  }
  return { asked: results.length, claimed };
}

// "Tu aplicación" (B7): the card on the applicant's tally shows where they are. D1 is the truth; every cron run sends
// each live applicant's stage and tally writes only what changed (POST /api/applications/stage, tally api/tally.py).
// none takes the card away (declined, on hold, a test). Times are UTC; the card shows them on the owner's phone clock.
const CAL = 'https://cal.com/despachobonsai/socios-20';   // the same event as src/lib/sequence.ts CAL
export type Stage = 'review' | 'invite' | 'call' | 'after_call' | 'measuring' | 'proposal' | 'partner' | 'none';
type StageRow = { id: string; status?: string | null; decision?: string | null; call_at?: string | null };

export function stageOf(a: StageRow, now = Date.now()): { stage: Stage; call_at?: string; book?: string } {
  const st = a.status ?? '';
  if (st === 'test' || st === 'declined' || st === 'hold' || a.decision === 'decline' || a.decision === 'hold') return { stage: 'none' };
  if (st === 'measuring' || st === 'proposal' || st === 'partner') return { stage: st };
  const at = Date.parse(a.call_at ?? '');
  if (st === 'call' || Number.isFinite(at)) return Number.isFinite(at) && at > now ? { stage: 'call', call_at: new Date(at).toISOString() } : { stage: 'after_call' };
  if (st === 'contacted') return { stage: 'invite', book: `${CAL}?metadata%5Bapplication%5D=${encodeURIComponent(a.id)}` };
  return { stage: 'review' };    // new, or invited with the first email still in its undo window
}

export async function syncStages(e: TallyEnv & { DB?: D1Read }, now = Date.now()): Promise<{ sent: number; changed: number }> {
  if (!e.DB || !e.TALLY_TENANTS_KEY) return { sent: 0, changed: 0 };
  const { results = [] } = await e.DB.prepare(
    "SELECT id, tenant, status, decision, call_at FROM applications WHERE tally_status = 'created' AND tenant IS NOT NULL AND created_at >= ? ORDER BY created_at DESC LIMIT 100",
  ).bind(new Date(now - 180 * DAY).toISOString()).all();
  if (!results.length) return { sent: 0, changed: 0 };
  const stages = results.map(r => ({ application: String(r.tenant), ...stageOf(r as StageRow, now) }));
  const r = await post<{ ok: boolean; changed?: number; error?: string }>(e, '/api/applications/stage', { stages });
  if (!r.ok) { console.error('stage sync:', r.error ?? 'failed'); return { sent: stages.length, changed: 0 }; }
  return { sent: stages.length, changed: r.changed ?? 0 };
}
