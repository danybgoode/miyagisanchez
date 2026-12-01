// Socios Bonsai (/socios) and The Bonsai Portfolio (/portfolio) applications. The browser posts the form here; the worker
// checks it and keeps it in KV (SOCIOS_APPLICATIONS), 1 year. Nothing else is stored: no IP, no cookies.
// Read them: npx wrangler kv key list --binding SOCIOS_APPLICATIONS --remote, then kv key get <key> --remote.
// Every new application also alerts the owner, after the response (never blocks the applicant):
// - Telegram @sissyfoobot, the Product stream (oracle-edge notify/README.md): secrets TELEGRAM_REPORTS_BOT_TOKEN / _CHAT_ID
// - Email to daniel@despachobonsai.com through Cloudflare Email Sending (binding MAIL, sender socios@notify.despachobonsai.com).
//   Email Sending only delivers to Email Routing *verified* addresses on this plan (error recipient_plan_restricted), and
//   daniel@ is a forwarding alias, so the worker sends to the verified inbox daniel@ forwards to: secret ALERT_EMAIL_TO
//   (kept out of the public repo). Unset → daniel@ (which Cloudflare would refuse, logged).
// A missing secret or binding just skips that channel; the application is already saved.
import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { SOCIOS } from '../../data/socios';

const ALERT_TO = 'daniel@despachobonsai.com';
const ALERT_FROM = { name: 'Socios Bonsai', email: 'socios@notify.despachobonsai.com' };
type App = Record<string, unknown> & { lang: 'es' | 'en' };
type Env = Record<string, unknown> & {
  TELEGRAM_REPORTS_BOT_TOKEN?: string; TELEGRAM_REPORTS_CHAT_ID?: string; ALERT_EMAIL_TO?: string;
  MAIL?: { send(m: { from: { name: string; email: string }; to: string; subject: string; text: string }): Promise<unknown> };
};

function describe(a: App, id: string) {
  const F = SOCIOS[a.lang].form;
  const lab = (opts: readonly { k: string; label: string }[], k: unknown) => opts.find(o => o.k === k)?.label ?? String(k ?? '');
  const many = (opts: readonly { k: string; label: string }[], ks: unknown) => (Array.isArray(ks) ? ks : []).map(k => lab(opts, k)).join(', ') || '—';
  const program = a.lang === 'es' ? 'Socios Bonsai (MX)' : 'Bonsai Portfolio (US)';
  const giro = a.giro === 'otro' || a.giro === 'other' ? `${lab(F.giros, a.giro)}: ${a.otro || '—'}` : lab(F.giros, a.giro);
  const lines = [
    `${a.negocio || '(sin nombre)'} · ${giro}`,
    `${lab(F.anosOpts, a.anos)} · ${a.sucursales} suc. · ventas ${lab(F.ventasOpts, a.ventas)}`,
    `Pedidos: ${many(F.canalesOpts, a.canales)}`,
    `Le quita tiempo: ${many(F.dolorOpts, a.dolor)}`,
    `30 días de números: ${a.treinta ? 'sí' : 'no'}`,
    `${a.nombre} · ${a.phone || '—'} · ${a.email || '—'}`,
    `Anuncio: ${a.variant || 'directo'}${(a.utm as Record<string, string>)?.utm_source ? ` · ${(a.utm as Record<string, string>).utm_source}` : ''}`,
  ];
  return { program, giro, lines, id };
}

async function alert(e: Env, a: App, id: string) {
  const d = describe(a, id);
  const wa = String(a.phone || '').replace(/\D/g, '');
  const reply = wa ? `https://wa.me/${a.lang === 'es' && wa.length === 10 ? '52' + wa : wa}` : (a.email ? `mailto:${a.email}` : '');
  const text = [`🌱 Despacho Bonsai · nueva aplicación ${d.program}`, ...d.lines, reply].filter(Boolean).join('\n');
  const jobs: Promise<unknown>[] = [];
  if (e.TELEGRAM_REPORTS_BOT_TOKEN && e.TELEGRAM_REPORTS_CHAT_ID) {
    jobs.push(fetch(`https://api.telegram.org/bot${e.TELEGRAM_REPORTS_BOT_TOKEN}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: e.TELEGRAM_REPORTS_CHAT_ID, text, disable_web_page_preview: true }),
    }));
  }
  if (e.MAIL) {
    jobs.push(e.MAIL.send({ from: ALERT_FROM, to: e.ALERT_EMAIL_TO || ALERT_TO, subject: `Nueva aplicación · ${a.negocio || d.giro} (${d.program})`,
      text: `${text}\n\nKV: ${id}\nnpx wrangler kv key get "${id}" --binding SOCIOS_APPLICATIONS --remote\n` }));
  }
  const r = await Promise.allSettled(jobs);
  r.forEach(x => { if (x.status === 'rejected') console.error('socios alert failed:', String(x.reason).slice(0, 200)); });
}

export const prerender = false;
const ONE_YEAR = 60 * 60 * 24 * 365;
const str = (v: unknown, n: number) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
const list = (v: unknown, n: number) => (Array.isArray(v) ? v : []).slice(0, n).map(x => str(x, 40)).filter(Boolean);

export const POST: APIRoute = async ({ request, locals }) => {
  let b: Record<string, unknown>;
  try { b = await request.json() as Record<string, unknown>; } catch { return Response.json({ ok: false, error: 'json' }, { status: 400 }); }
  if (str(b.hp, 10)) return Response.json({ ok: true });                       // honeypot: bots fill every field
  const lang = b.lang === 'en' ? 'en' : 'es';
  const app = {
    lang,
    at: new Date().toISOString(),
    variant: str(b.variant, 16),
    giro: str(b.giro, 40), otro: str(b.otro, 80), anos: str(b.anos, 10), sucursales: Math.max(1, Math.min(50, Number(b.sucursales) || 1)),
    ventas: str(b.ventas, 16), canales: list(b.canales, 8), dolor: list(b.dolor, 3),
    nombre: str(b.nombre, 80), negocio: str(b.negocio, 120), phone: str(b.phone, 30), email: str(b.email, 120).toLowerCase(),
    treinta: b.treinta !== false,
    utm: Object.fromEntries(Object.entries((b.utm && typeof b.utm === 'object') ? b.utm as Record<string, unknown> : {}).slice(0, 6).map(([k, v]) => [str(k, 20), str(v, 100)])),
  };
  const phoneOk = app.phone.replace(/\D/g, '').length >= 10;
  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(app.email);
  const contactOk = lang === 'es' ? phoneOk : emailOk;
  if (!app.giro || !app.anos || !app.ventas || !app.nombre || !contactOk) return Response.json({ ok: false, error: 'fields' }, { status: 422 });
  const kv = (env as unknown as { SOCIOS_APPLICATIONS?: { put(k: string, v: string, o?: object): Promise<void> } }).SOCIOS_APPLICATIONS;
  if (!kv) return Response.json({ ok: false, error: 'store' }, { status: 503 });
  const id = `${lang}:${app.at}:${crypto.randomUUID().slice(0, 8)}`;
  await kv.put(id, JSON.stringify(app), { expirationTtl: ONE_YEAR, metadata: { giro: app.giro, ventas: app.ventas, negocio: app.negocio.slice(0, 60) } });
  const job = alert(env as unknown as Env, app as App, id).catch(err => console.error('socios alert:', String(err).slice(0, 200)));
  const ctx = (locals as { cfContext?: { waitUntil(p: Promise<unknown>): void } }).cfContext;
  if (ctx) ctx.waitUntil(job); else await job;
  return Response.json({ ok: true, id: id.split(':').pop() });
};
