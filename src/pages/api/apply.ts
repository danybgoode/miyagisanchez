// Socios Bonsai (/socios, es) and The Bonsai Portfolio (/portfolio, en) applications.
// The browser posts the form here. The worker checks it and saves it:
// - D1 database `socios`, table `applications` (binding DB): the record we both read. Dashboard → Storage & Databases →
//   D1 → socios, or: npx wrangler d1 execute socios --remote --command "SELECT * FROM applications ORDER BY created_at DESC"
// - KV SOCIOS_APPLICATIONS: a raw JSON backup of the same submission (1 year).
// No IP, no cookies. Then it alerts the owner, after the response (never slows the applicant), in the applicant's language:
// - Telegram @sissyfoobot, the Product stream (oracle-edge notify/README.md): secrets TELEGRAM_REPORTS_BOT_TOKEN / _CHAT_ID
// - Email through Cloudflare Email Sending (binding MAIL, sender socios@notify.despachobonsai.com). Email Sending only delivers
//   to Email Routing *verified* addresses on this plan (recipient_plan_restricted) and daniel@ is a forwarding alias, so it goes
//   to the verified inbox daniel@ forwards to: secret ALERT_EMAIL_TO (kept out of the public repo).
// A missing secret or binding skips that channel; the application is already saved.
// Get your tally (tally/plans/get-your-tally.md, S1/S2): before answering, the worker asks tally to create the tenant
// (POST <TALLY_URL>/api/tenants, X-Tally-Key = secret TALLY_TENANTS_KEY) and returns the link, so the success screen is
// the owner's tally. If tally is slow or down the application still succeeds ({tally: 'pending'}); tally_status in D1
// says so and the Telegram alert carries a re-send command. The alert gives Daniel the owner-view link and, when they
// opted in, a tap-to-send WhatsApp welcome with their link (stage 0: a person taps Send).
import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { SOCIOS } from '../../data/socios';

export const prerender = false;
const ONE_YEAR = 60 * 60 * 24 * 365;
const ALERT_TO = 'daniel@despachobonsai.com';
const ALERT_FROM = { name: 'Socios Bonsai', email: 'socios@notify.despachobonsai.com' };

type Lang = 'es' | 'en';
type App = {
  id: string; at: string; lang: Lang; program: string; variant: string;
  giro: string; otro: string; anos: string; sucursales: number; ventas: string; canales: string[]; dolor: string[];
  nombre: string; negocio: string; phone: string; email: string; treinta: boolean; utm: Record<string, string>;
  website: string; instagram: string; phone_code: string;
  tools: string[]; giro_q: string; money: { sueldo: string; meta: number; fijos: number }; wa_optin: boolean;
  country: string; region: string; city: string; tz: string; browser_lang: string; device: string; referrer: string; landing: string; secs: number;
};
type D1 = { prepare(q: string): { bind(...v: unknown[]): { run(): Promise<unknown> } } };
type KV = { put(k: string, v: string, o?: object): Promise<void> };
type Env = {
  DB?: D1; SOCIOS_APPLICATIONS?: KV; ALERT_EMAIL_TO?: string; TALLY_TENANTS_KEY?: string; TALLY_URL?: string;
  TELEGRAM_REPORTS_BOT_TOKEN?: string; TELEGRAM_REPORTS_CHAT_ID?: string;
  MAIL?: { send(m: { from: { name: string; email: string }; to: string; subject: string; text: string; html: string }): Promise<unknown> };
};

const str = (v: unknown, n: number) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
const list = (v: unknown, n: number) => (Array.isArray(v) ? v : []).slice(0, n).map(x => str(x, 40)).filter(Boolean);
// The business field takes a name, a website or an @handle: keep the raw text and pull out what helps us find it.
function findable(raw: string) {
  const t = raw.trim();
  const ig = t.match(/^@([A-Za-z0-9._]{2,30})$/) || t.match(/instagram\.com\/([A-Za-z0-9._]{2,30})/i);
  if (ig) return { website: '', instagram: `https://instagram.com/${ig[1]}` };
  const url = t.match(/^(https?:\/\/)?((?:[a-z0-9-]+\.)+[a-z]{2,})(\/\S*)?$/i);
  return url ? { website: `https://${url[2].toLowerCase()}${url[3] ?? ''}`, instagram: '' } : { website: '', instagram: '' };
}
function deviceOf(ua: string, sw: number) {
  const os = /iphone|ipad/i.test(ua) ? 'iOS' : /android/i.test(ua) ? 'Android' : /mac os/i.test(ua) ? 'macOS' : /windows/i.test(ua) ? 'Windows' : /linux/i.test(ua) ? 'Linux' : '';
  const kind = /ipad|tablet/i.test(ua) ? 'tablet' : /mobi|iphone|android/i.test(ua) || (sw > 0 && sw < 700) ? 'mobile' : 'desktop';
  return [kind, os].filter(Boolean).join(' · ');
}
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

// Words the alert needs, per language. Option labels come from the form itself (src/data/socios.ts).
const L = {
  es: { title: 'Nueva aplicación', program: 'Socios Bonsai · CDMX', business: 'Negocio', type: 'Giro', years: 'Años abierto', locations: 'Sucursales',
        revenue: 'Ventas al mes', channels: 'Pedidos por', pains: 'Le quita tiempo', wants30: '30 días de números', yes: 'Sí', no: 'No',
        contact: 'Contacto', name: 'Nombre', phone: 'WhatsApp', email: 'Correo', source: 'Llegó por', direct: 'directo',
        reply: 'Responder por WhatsApp', replyMail: 'Responder por correo', record: 'Registro', noName: '(sin nombre)',
        website: 'Sitio / Instagram', where: 'Desde', device: 'Dispositivo', maps: 'Buscar en Maps', site: 'Abrir sitio', formTime: 'Llenó el formulario en' },
  en: { title: 'New application', program: 'Bonsai Portfolio · US', business: 'Business', type: 'Type', years: 'Years open', locations: 'Locations',
        revenue: 'Yearly revenue', channels: 'Orders via', pains: 'Eats their time', wants30: '30 days of numbers', yes: 'Yes', no: 'No',
        contact: 'Contact', name: 'Name', phone: 'Phone', email: 'Email', source: 'Came from', direct: 'direct',
        reply: 'Reply on WhatsApp', replyMail: 'Reply by email', record: 'Record', noName: '(no name)',
        website: 'Website / Instagram', where: 'From', device: 'Device', maps: 'Find on Maps', site: 'Open website', formTime: 'Filled the form in' },
} as const;

function describe(a: App) {
  const F = SOCIOS[a.lang].form, W = L[a.lang];
  const lab = (opts: readonly { k: string; label: string }[], k: string) => opts.find(o => o.k === k)?.label ?? k;
  const many = (opts: readonly { k: string; label: string }[], ks: string[]) => ks.map(k => lab(opts, k)).join(', ') || '—';
  const giro = a.giro === 'otro' || a.giro === 'other' ? `${lab(F.giros, a.giro)}: ${a.otro || '—'}` : lab(F.giros, a.giro);
  const src = [a.variant ? `ad ${a.variant}` : W.direct, a.utm.utm_source, a.utm.utm_campaign].filter(Boolean).join(' · ');
  const digits = a.phone.replace(/\D/g, '');   // stored as +E.164 (country code picked in the form)
  const wa = digits ? `https://wa.me/${digits}` : '';
  const who = a.negocio.replace(/^@/, '').replace(/^https?:\/\//i, '').replace(/\/.*$/, '');   // name, domain or handle
  const q = encodeURIComponent([who, a.city].filter(Boolean).join(' '));
  const maps = q ? `https://www.google.com/maps/search/?api=1&query=${q}` : '';
  const where = [a.city, a.region, a.country].filter(Boolean).join(', ');
  const rows: [string, string][] = [
    [W.business, a.negocio || W.noName], [W.type, giro], [W.years, lab(F.anosOpts, a.anos)], [W.locations, String(a.sucursales)],
    [W.revenue, lab(F.ventasOpts, a.ventas)], [W.channels, many(F.canalesOpts, a.canales)], [W.pains, many(F.dolorOpts, a.dolor)],
    [W.wants30, a.treinta ? W.yes : W.no], [W.website, a.website || a.instagram || '—'], [W.name, a.nombre], [W.phone, a.phone || '—'], [W.email, a.email || '—'],
    [W.where, [where, a.tz].filter(Boolean).join(' · ') || '—'], [W.device, a.device || '—'], [W.source, src],
    [W.formTime, a.secs ? `${Math.floor(a.secs / 60)}m ${a.secs % 60}s` : '—'],
  ];
  return { W, giro, rows, wa, maps, where };
}

type Tally = { ok: boolean; tenant?: string; link?: string; google?: boolean; error?: string };
const TALLY = 'https://tally.despachobonsai.com';
const WELCOME = {
  es: (name: string, biz: string, link: string) => `¡Hola ${name}! Este es tu tally${biz ? ` de ${biz}` : ''} 👇\n${link}\n\nAhí ves tus números. Los cuadros vacíos te dicen qué conectar. Cada noche a las 8 te mando tu resumen por aquí. Si no lo quieres, contesta BAJA.`,
  en: (name: string, biz: string, link: string) => `Hi ${name}! Here's your tally${biz ? ` for ${biz}` : ''} 👇\n${link}\n\nYour numbers live there; empty tiles tell you what to connect. I'll text you a summary every night at 8. Reply STOP anytime.`,
};

async function createTenant(e: Env, a: App): Promise<Tally> {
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

function tallyLines(a: App, t: Tally): string[] {
  if (!t.ok || !t.tenant) return [`🌱 tally: pendiente (${t.error ?? '?'}) · tally tenants link ${a.id}`];
  const out = [`🌱 tally: ${TALLY}/t/${t.tenant}${t.google ? ' · Google ✓' : ' · Google ✗'}`];
  const digits = a.phone.replace(/\D/g, '');
  if (a.wa_optin && digits && t.link) {
    const first = a.nombre.trim().split(' ')[0] || '';
    const who = a.negocio.replace(/^@/, '').replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
    out.push(`✉️ Bienvenida (toca y envía): https://wa.me/${digits}?text=${encodeURIComponent(WELCOME[a.lang](first, who, t.link))}`);
  }
  return out;
}

function telegramText(a: App, t?: Tally) {
  const { W, giro, rows, wa, maps, where } = describe(a);
  const pick = (k: string) => rows.find(r => r[0] === k)?.[1] ?? '';
  return [
    `🌱 Despacho Bonsai · ${W.title} · ${W.program}`,
    `${a.negocio || W.noName} · ${giro}`,
    `${pick(W.years)} · ${W.locations} ${a.sucursales} · ${pick(W.revenue)}`,
    `${W.channels}: ${pick(W.channels)}`,
    `${W.pains}: ${pick(W.pains)}`,
    `${W.wants30}: ${pick(W.wants30)}`,
    `${a.nombre} · ${a.phone || '—'} · ${a.email || '—'}`,
    a.website || a.instagram ? `${W.website}: ${a.website || a.instagram}` : '',
    `${W.where}: ${where || '—'} · ${a.device || '—'}`,
    `${W.source}: ${pick(W.source)} · #${a.id}`,
    wa || (a.email ? `mailto:${a.email}` : ''),
    maps ? `Maps: ${maps}` : '',
    ...(t ? tallyLines(a, t) : []),
  ].filter(Boolean).join('\n');
}

function emailHtml(a: App) {
  const { W, rows, wa, maps } = describe(a);
  const tr = rows.map(([k, v]) => `<tr><td style="padding:8px 12px 8px 0;border-bottom:1px solid #E1DED4;color:#6A685F;font:12px/1.4 ui-monospace,Menlo,monospace;text-transform:uppercase;letter-spacing:.04em;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:8px 0;border-bottom:1px solid #E1DED4;font:15px/1.45 -apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#0E0E0E">${esc(v)}</td></tr>`).join('');
  const btn = (href: string, label: string, bg: string) => `<a href="${esc(href)}" style="display:inline-block;background:${bg};color:#0E0E0E;font:700 14px/1 -apple-system,Segoe UI,Helvetica,Arial,sans-serif;text-transform:uppercase;letter-spacing:.04em;text-decoration:none;padding:12px 16px;margin:0 8px 8px 0;border:1.5px solid #0E0E0E">${esc(label)}</a>`;
  const buttons = [wa && btn(wa, W.reply, '#25D366'), a.email && btn(`mailto:${a.email}`, W.replyMail, '#CDE030'),
    (a.website || a.instagram) && btn(a.website || a.instagram, W.site, '#FFFFFF'), maps && btn(maps, W.maps, '#FFFFFF')].filter(Boolean).join('');
  return `<!doctype html><html lang="${a.lang}"><body style="margin:0;background:#ECEAE3;padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#FFFDF6;border:1.5px solid #0E0E0E">
<tr><td style="background:#0E0E0E;padding:16px 20px"><span style="display:inline-block;background:#CDE030;color:#0E0E0E;font:900 14px/1 Arial,sans-serif;padding:5px 6px;margin-right:10px">DB</span><span style="color:#ECEAE3;font:700 12px/1 ui-monospace,Menlo,monospace;letter-spacing:.12em;text-transform:uppercase">${esc(W.program)}</span></td></tr>
<tr><td style="padding:22px 20px 6px"><div style="font:900 26px/1.05 -apple-system,Segoe UI,Helvetica,Arial,sans-serif;text-transform:uppercase;color:#0E0E0E">${esc(W.title)}</div>
<div style="font:600 18px/1.35 -apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#2B2B29;margin-top:6px">${esc(a.negocio || W.noName)}</div></td></tr>
<tr><td style="padding:12px 20px 4px">${buttons}</td></tr>
<tr><td style="padding:4px 20px 8px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${tr}</table></td></tr>
<tr><td style="padding:10px 20px 20px;color:#6A685F;font:11px/1.5 ui-monospace,Menlo,monospace">${esc(W.record)} #${esc(a.id)} · ${esc(a.at)} · D1 socios.applications</td></tr>
</table></body></html>`;
}

async function alert(e: Env, a: App, t?: Tally) {
  const W = L[a.lang];
  const jobs: Promise<unknown>[] = [];
  if (e.TELEGRAM_REPORTS_BOT_TOKEN && e.TELEGRAM_REPORTS_CHAT_ID) {
    jobs.push(fetch(`https://api.telegram.org/bot${e.TELEGRAM_REPORTS_BOT_TOKEN}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: e.TELEGRAM_REPORTS_CHAT_ID, text: telegramText(a, t), disable_web_page_preview: true }),
    }).then(r => { if (!r.ok) throw new Error(`telegram ${r.status}`); }));
  }
  if (e.MAIL) {
    jobs.push(e.MAIL.send({ from: ALERT_FROM, to: e.ALERT_EMAIL_TO || ALERT_TO,
      subject: `${W.title} · ${a.negocio || describe(a).giro} · ${W.program}`, text: telegramText(a), html: emailHtml(a) }));
  }
  const r = await Promise.allSettled(jobs);
  r.forEach(x => { if (x.status === 'rejected') console.error('socios alert failed:', String(x.reason).slice(0, 200)); });
}

export const POST: APIRoute = async ({ request, locals }) => {
  let b: Record<string, unknown>;
  try { b = await request.json() as Record<string, unknown>; } catch { return Response.json({ ok: false, error: 'json' }, { status: 400 }); }
  if (str(b.hp, 10)) return Response.json({ ok: true });                       // honeypot: bots fill every field
  const lang: Lang = b.lang === 'en' ? 'en' : 'es';
  const a: App = {
    id: crypto.randomUUID().slice(0, 8),
    at: new Date().toISOString(),
    lang, program: lang === 'en' ? 'portfolio-us' : 'socios-mx',
    variant: str(b.variant, 16),
    giro: str(b.giro, 40), otro: str(b.otro, 80), anos: str(b.anos, 10), sucursales: Math.max(1, Math.min(50, Number(b.sucursales) || 1)),
    ventas: str(b.ventas, 16), canales: list(b.canales, 8), dolor: list(b.dolor, 3),
    nombre: str(b.nombre, 80), negocio: str(b.negocio, 160), phone: str(b.phone, 20).replace(/[^\d+]/g, ''), email: str(b.email, 120).toLowerCase(),
    treinta: b.treinta !== false,
    tools: list(b.tools, 16), giro_q: str(b.giro_q, 20), wa_optin: b.wa_optin === true,
    money: (() => { const m = (b.money && typeof b.money === 'object') ? b.money as Record<string, unknown> : {};
      const n = (v: unknown, max: number) => Math.max(0, Math.min(max, Math.round(Number(v) || 0)));
      return { sueldo: ['no', 'sobra', 'fijo'].includes(String(m.sueldo)) ? String(m.sueldo) : '', meta: n(m.meta, 1e8), fijos: n(m.fijos, 1e9) }; })(),
    ...findable(str(b.negocio, 160)), phone_code: str(b.phone_code, 4).replace(/\D/g, ''),
    country: '', region: '', city: '', tz: '', browser_lang: '', device: '', referrer: '', landing: '', secs: 0,
    utm: Object.fromEntries(Object.entries((b.utm && typeof b.utm === 'object') ? b.utm as Record<string, unknown> : {}).slice(0, 6).map(([k, v]) => [str(k, 20), str(v, 100)])),
  };
  const m = (b.meta && typeof b.meta === 'object') ? b.meta as Record<string, unknown> : {};
  const cf = ((request as unknown as { cf?: Record<string, unknown> }).cf ?? {}) as Record<string, unknown>;
  a.country = str(cf.country, 4); a.region = str(cf.region, 60); a.city = str(cf.city, 60);
  a.tz = str(m.tz, 60) || str(cf.timezone, 60); a.browser_lang = str(m.lang, 20);
  a.device = deviceOf(request.headers.get('user-agent') ?? '', Number(m.sw) || 0);
  a.referrer = str(m.ref, 200); a.landing = str(m.landing, 300); a.secs = Math.max(0, Math.min(86400, Math.round(Number(m.secs) || 0)));
  const nd = a.phone.replace(/\D/g, '').length;
  const phoneOk = nd >= 8 && nd <= 15;
  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(a.email);
  if (!a.giro || !a.anos || !a.ventas || !a.nombre || !(lang === 'es' ? phoneOk : emailOk)) return Response.json({ ok: false, error: 'fields' }, { status: 422 });

  const e = env as unknown as Env;
  if (!e.DB && !e.SOCIOS_APPLICATIONS) return Response.json({ ok: false, error: 'store' }, { status: 503 });
  const test = /smoke|test/i.test(a.utm.utm_source ?? '') || /^test/i.test(a.variant);
  const saved = await Promise.allSettled([
    e.DB?.prepare(`INSERT INTO applications (id, created_at, program, lang, variant, business, giro, giro_other, years, locations, revenue,
      channels, pains, name, phone, email, wants_30d, utm_source, utm_medium, utm_campaign, utm_content, status,
      website, instagram, phone_code, country, region, city, timezone, browser_lang, device, referrer, landing, form_secs,
      tools, giro_q, money, wa_optin)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(a.id, a.at, a.program, a.lang, a.variant || null, a.negocio || null, a.giro,
      a.otro || null, a.anos, a.sucursales, a.ventas, a.canales.join(','), a.dolor.join(','), a.nombre, a.phone || null, a.email || null,
      a.treinta ? 1 : 0, a.utm.utm_source ?? null, a.utm.utm_medium ?? null, a.utm.utm_campaign ?? null, a.utm.utm_content ?? null,
      test ? 'test' : 'new', a.website || null, a.instagram || null, a.phone_code || null, a.country || null, a.region || null,
      a.city || null, a.tz || null, a.browser_lang || null, a.device || null, a.referrer || null, a.landing || null, a.secs || null,
      a.tools.join(',') || null, a.giro_q || null, JSON.stringify(a.money), a.wa_optin ? 1 : 0).run(),
    e.SOCIOS_APPLICATIONS?.put(`${lang}:${a.at}:${a.id}`, JSON.stringify(a), { expirationTtl: ONE_YEAR, metadata: { giro: a.giro, ventas: a.ventas, negocio: a.negocio.slice(0, 60) } }),
  ]);
  saved.forEach(x => { if (x.status === 'rejected') console.error('socios save failed:', String(x.reason).slice(0, 200)); });
  if (saved.every(x => x.status === 'rejected')) return Response.json({ ok: false, error: 'store' }, { status: 503 });

  const t = await createTenant(e, a);
  if (!t.ok) console.error('tally tenant:', t.error);
  const record = e.DB?.prepare('UPDATE applications SET tenant = ?, tally_status = ? WHERE id = ?').bind(t.tenant ?? null, t.ok ? 'created' : 'pending', a.id).run()
    .catch(err => console.error('tally status:', String(err).slice(0, 200)));
  const job = Promise.all([alert(e, a, t), record]).catch(err => console.error('socios alert:', String(err).slice(0, 200)));
  const ctx = (locals as { cfContext?: { waitUntil(p: Promise<unknown>): void } }).cfContext;
  if (ctx) ctx.waitUntil(job); else await job;
  return Response.json(t.ok ? { ok: true, id: a.id, tenant: t.tenant, link: t.link } : { ok: true, id: a.id, tally: 'pending' });
};
