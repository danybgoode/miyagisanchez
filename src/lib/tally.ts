// Get your tally: the landing ↔ tally link (tally/plans/get-your-tally.md, S1/S2).
// Used by /api/apply (right after an application is saved) and by the Worker's cron (src/worker.ts), which re-posts any
// application that reached D1 but not tally (tally_status = 'pending'), so no applicant falls through.

export type TallyApp = {
  id: string; lang: 'es' | 'en'; giro: string; negocio: string; nombre: string; phone: string; email: string;
  city: string; country: string; website: string; instagram: string; wa_optin: boolean;
  canales: string[]; dolor: string[]; tools: string[]; giro_q: string; anos: string; sucursales: number; ventas: string;
  money: { sueldo: string; meta: number; fijos: number };
};
export type Tally = { ok: boolean; tenant?: string; link?: string; google?: boolean; created?: boolean; error?: string };
export type TallyEnv = { TALLY_TENANTS_KEY?: string; TALLY_URL?: string; TELEGRAM_REPORTS_BOT_TOKEN?: string; TELEGRAM_REPORTS_CHAT_ID?: string };

export const TALLY = 'https://tally.despachobonsai.com';
const WELCOME = {
  es: (name: string, biz: string, link: string) => `¡Hola ${name}! Este es tu tally${biz ? ` de ${biz}` : ''} 👇\n${link}\n\nAhí ves tus números. Los cuadros vacíos te dicen qué conectar. Cada noche a las 8 te mando tu resumen por aquí. Si no lo quieres, contesta BAJA.`,
  en: (name: string, biz: string, link: string) => `Hi ${name}! Here's your tally${biz ? ` for ${biz}` : ''} 👇\n${link}\n\nYour numbers live there; empty tiles tell you what to connect. I'll text you a summary every night at 8. Reply STOP anytime.`,
};

export async function createTenant(e: TallyEnv, a: TallyApp): Promise<Tally> {
  if (!e.TALLY_TENANTS_KEY) return { ok: false, error: 'TALLY_TENANTS_KEY not set' };
  const body = {
    application: a.id, lang: a.lang, giro: a.giro, business: a.negocio, name: a.nombre, phone: a.phone, email: a.email,
    city: a.city, country: a.country, website: a.website || a.instagram, wa_optin: a.wa_optin, email_optin: !!a.email,
    answers: { channels: a.canales, pains: a.dolor, tools: a.tools, giro_q: a.giro_q, years: a.anos, locations: a.sucursales, revenue: a.ventas, money: a.money },
  };
  try {
    const r = await fetch(`${e.TALLY_URL || TALLY}/api/tenants`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Tally-Key': e.TALLY_TENANTS_KEY }, body: JSON.stringify(body),
      signal: AbortSignal.timeout(9000),
    });
    const j = await r.json().catch(() => ({})) as Tally;
    return r.ok && j.link ? { ...j, ok: true } : { ok: false, error: `tally ${r.status} ${j.error ?? ''}`.trim() };
  } catch (err) {
    return { ok: false, error: String(err).slice(0, 120) };
  }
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
    sucursales: Number(r.locations) || 1, ventas: s(r.revenue), money,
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
    const t = await createTenant(e, a);
    if (!t.ok) continue;
    recovered++;
    await e.DB.prepare('UPDATE applications SET tenant = ?, tally_status = ? WHERE id = ?').bind(t.tenant ?? null, 'created', a.id).run();
    if (e.TELEGRAM_REPORTS_BOT_TOKEN && e.TELEGRAM_REPORTS_CHAT_ID) {
      const text = [`🌱 Despacho Bonsai · tally recuperado · ${a.negocio || a.id}`, `${a.nombre} · ${a.phone || a.email || '—'}`, ...tallyLines(a, t)].join('\n');
      await fetch(`https://api.telegram.org/bot${e.TELEGRAM_REPORTS_BOT_TOKEN}/sendMessage`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: e.TELEGRAM_REPORTS_CHAT_ID, text, disable_web_page_preview: true }),
      }).catch(() => undefined);
    }
  }
  return { tried: results.length, recovered };
}
