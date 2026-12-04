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
// Two forms post here:
// - form: 'application' (/socios, /portfolio, in both languages; src/data/bank.ts). Applying creates no account: the worker
//   hands the application to tally (POST <TALLY_URL>/api/applications), which emails the receipt and answers with a private
//   link to create a tally from it later. Two reminders go out from the cron (src/lib/tally.ts), never more.
// - form: 'tally' (/tally, /en/tally; program tally-mx | tally-us): an account is the point, so tally creates it at once
//   (POST /api/tenants) and the answer is the link to open it.
// If tally is slow or down the application still succeeds and the cron tries again (tally_status = 'pending').
import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { SOCIOS } from '../../data/socios';
import { SECTORS, STAGE, SIZE, SIZE_NONE, KEEPER, knowOf, label, sectorOf, type Opt3 } from '../../data/bank';
import { PROGRAM, type Market } from '../../data/apply';
import { createTenant, postApplication, tallyLines, claimLines, type Tally, type Claim } from '../../lib/tally';
import { growth, VID } from '../../lib/experiment';
import { fit, BAND } from '../../lib/fit';
import { reviewUrl, type SeqEnv } from '../../lib/sequence';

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
  sector: string; know: string[]; keeper: string; hero: string;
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

const V2 = {
  es: { stage: 'En qué punto está', first: 'Resolver primero', know: 'Quiere saber los lunes', keeper: 'Lleva las cuentas', hero: 'Vio' },
  en: { stage: 'Where it is today', first: 'Fix first', know: 'Wants to know on Mondays', keeper: 'Keeps the books', hero: 'Saw' },
} as const;
const TALLY_ONLY = { es: { title: 'Nuevo tally', program: 'Saca tu tally' }, en: { title: 'New tally', program: 'Get your tally (EN)' } };

function describe(a: App) {
  const F = SOCIOS[a.lang].form, W = a.program.startsWith('tally-') ? { ...L[a.lang], ...TALLY_ONLY[a.lang] } : { ...L[a.lang], program: a.program === PROGRAM.us ? 'Bonsai Portfolio · US' : 'Socios Bonsai · México' };
  const lab = (opts: readonly { k: string; label: string }[], k: string) => opts.find(o => o.k === k)?.label ?? k;
  const many = (opts: readonly { k: string; label: string }[], ks: string[]) => ks.map(k => lab(opts, k)).join(', ') || '—';
  const sec = sectorOf(a.sector), n = a.lang === 'en' ? 1 : 0, names = (o: readonly Opt3[], ks: string[]) => ks.map(k => label(o, k, n)).join(', ') || '—';
  const giro = sec ? [sec.l[n], label(sec.sub, a.giro, n) !== sec.k ? label(sec.sub, a.giro, n) : '', a.otro].filter(Boolean).join(' · ') : a.giro === 'otro' || a.giro === 'other' ? `${lab(F.giros, a.giro)}: ${a.otro || '—'}` : lab(F.giros, a.giro);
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
  if (sec) {                                             // the new form: its own questions, its own rows
    const X = V2[a.lang], [mk, size] = a.ventas.split('-');
    const mid: [string, string][] = [[sec.stageQ?.[n] ?? X.stage, label(sec.stage ?? STAGE, a.anos, n)], [a.lang === 'en' ? 'Monthly sales' : 'Ventas al mes', label([SIZE_NONE, ...SIZE[mk === 'us' ? 'us' : 'mx']], size, n)],
      [X.first, names(sec.pains, a.dolor)], [X.know, names(knowOf(sec), a.know)], [X.keeper, label(KEEPER, a.keeper, n)]];
    rows.splice(2, rows.findIndex(x => x[0] === W.website) - 2, ...mid);
    rows.push([X.hero, a.hero || '—']);
  }
  return { W, giro, rows, wa, maps, where, sec };
}

function telegramText(a: App, t?: Tally, c?: Claim, review: string[] = []) {
  const { W, giro, rows, wa, maps, where, sec } = describe(a);
  const pick = (k: string) => rows.find(r => r[0] === k)?.[1] ?? '';
  if (sec) return [
    `🌱 Despacho Bonsai · ${W.title} · ${W.program}`, `${a.negocio || W.noName} · ${giro}`, ...review,
    ...rows.slice(2, rows.findIndex(x => x[0] === W.website)).map(([k, v]) => `${k}: ${v}`),
    `${a.nombre} · ${a.phone || '—'} · ${a.email || '—'}`, a.website || a.instagram ? `${W.website}: ${a.website || a.instagram}` : '',
    `${W.where}: ${where || '—'} · ${a.device || '—'}`, `${W.source}: ${pick(W.source)} · ${a.hero} · #${a.id}`,
    a.email ? `mailto:${a.email}` : '', wa ? `WhatsApp (respaldo): ${wa}` : '', maps ? `Maps: ${maps}` : '', ...(c ? claimLines(a, c) : []),
  ].filter(Boolean).join('\n');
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

function emailHtml(a: App, review?: { url: string; score: number; band: string }) {
  const { W, rows, wa, maps } = describe(a);
  const tr = rows.map(([k, v]) => `<tr><td style="padding:8px 12px 8px 0;border-bottom:1px solid #E1DED4;color:#6A685F;font:12px/1.4 ui-monospace,Menlo,monospace;text-transform:uppercase;letter-spacing:.04em;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:8px 0;border-bottom:1px solid #E1DED4;font:15px/1.45 -apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#0E0E0E">${esc(v)}</td></tr>`).join('');
  const btn = (href: string, label: string, bg: string) => `<a href="${esc(href)}" style="display:inline-block;background:${bg};color:#0E0E0E;font:700 14px/1 -apple-system,Segoe UI,Helvetica,Arial,sans-serif;text-transform:uppercase;letter-spacing:.04em;text-decoration:none;padding:12px 16px;margin:0 8px 8px 0;border:1.5px solid #0E0E0E">${esc(label)}</a>`;
  const buttons = [review?.url && btn(review.url, `Revisar y decidir · ${review.score}/100 ${review.band}`, '#0E0E0E').replace('color:#0E0E0E;font', 'color:#CDE030;font'), a.email && btn(`mailto:${a.email}`, W.replyMail, '#CDE030'), wa && btn(wa, W.reply, '#FFFFFF'),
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

async function alert(e: Env, a: App, t?: Tally, c?: Claim) {
  const { W } = describe(a);
  // Applications (not tally sign-ups) get the fit check and the link to decide: nothing goes to the applicant before that.
  const F = a.sector ? fit({ program: a.program, sector: a.sector, years: a.anos, revenue: a.ventas, country: a.country, email: a.email, phone: a.phone,
    website: a.website, instagram: a.instagram, business: a.negocio, tally_status: null, keeper: a.keeper, form_secs: a.secs, pains: a.dolor.join(',') }) : null;
  const url = F ? await reviewUrl(e as unknown as SeqEnv, a.id).catch(() => '') : '';
  const review = F ? [`🎯 Ajuste ${F.score}/100 · ${BAND[F.band][0]}${F.flags.length ? ` · ⚠ ${F.flags.map(f => f[0]).join('; ')}` : ''}`, ...(url ? [`👉 Revisar y decidir: ${url}`] : [])] : [];
  const jobs: Promise<unknown>[] = [];
  if (e.TELEGRAM_REPORTS_BOT_TOKEN && e.TELEGRAM_REPORTS_CHAT_ID) {
    jobs.push(fetch(`https://api.telegram.org/bot${e.TELEGRAM_REPORTS_BOT_TOKEN}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: e.TELEGRAM_REPORTS_CHAT_ID, text: telegramText(a, t, c, review), disable_web_page_preview: true }),
    }).then(r => { if (!r.ok) throw new Error(`telegram ${r.status}`); }));
  }
  if (e.MAIL) {
    jobs.push(e.MAIL.send({ from: ALERT_FROM, to: e.ALERT_EMAIL_TO || ALERT_TO,
      subject: `${W.title}${F ? ` · ${F.score}/100` : ''} · ${a.negocio || describe(a).giro} · ${W.program}`, text: telegramText(a, undefined, undefined, review), html: emailHtml(a, F && url ? { url, score: F.score, band: BAND[F.band][0] } : undefined) }));
  }
  const r = await Promise.allSettled(jobs);
  r.forEach(x => { if (x.status === 'rejected') console.error('socios alert failed:', String(x.reason).slice(0, 200)); });
}

/** Keys the form can send, per question: anything else is dropped, so the database only holds answers we have a label for. */
const only = (opts: readonly Opt3[], v: unknown) => { const k = str(v, 24); return opts.some(o => o[0] === k) ? k : ''; };
const some = (opts: readonly Opt3[], v: unknown) => list(v, 2).filter(k => opts.some(o => o[0] === k));

export const POST: APIRoute = async ({ request, locals, cookies }) => {
  let b: Record<string, unknown>;
  try { b = await request.json() as Record<string, unknown>; } catch { return Response.json({ ok: false, error: 'json' }, { status: 400 }); }
  if (str(b.hp, 10)) return Response.json({ ok: true });                       // honeypot: bots fill every field
  const lang: Lang = b.lang === 'en' ? 'en' : 'es';
  const onlyTally = b.form === 'tally', isApp = b.form === 'application';
  if (!onlyTally && !isApp) return Response.json({ ok: false, error: 'fields' }, { status: 422 });
  const market: Market = b.market === 'us' ? 'us' : 'mx';
  const a: App = {
    id: crypto.randomUUID().slice(0, 8),
    at: new Date().toISOString(),
    lang, program: onlyTally ? (lang === 'en' ? 'tally-us' : 'tally-mx') : PROGRAM[market],
    variant: str(b.variant, 16),
    giro: str(b.giro, 40), otro: str(b.otro, 80), anos: str(b.anos, 10), sucursales: Math.max(1, Math.min(50, Number(b.sucursales) || 1)),
    ventas: str(b.ventas, 16), canales: list(b.canales, 8), dolor: list(b.dolor, 3),
    nombre: str(b.nombre, 80), negocio: str(b.negocio, 160), phone: str(b.phone, 20).replace(/[^\d+]/g, ''), email: str(b.email, 120).toLowerCase(),
    treinta: b.treinta !== false,
    tools: list(b.tools, 16), giro_q: str(b.giro_q, 20), wa_optin: b.wa_optin === true,
    money: (() => { const m = (b.money && typeof b.money === 'object') ? b.money as Record<string, unknown> : {};
      const n = (v: unknown, max: number) => Math.max(0, Math.min(max, Math.round(Number(v) || 0)));
      return { sueldo: ['no', 'sobra', 'fijo'].includes(String(m.sueldo)) ? String(m.sueldo) : '', meta: n(m.meta, 1e8), fijos: n(m.fijos, 1e9) }; })(),
    sector: '', know: [], keeper: '', hero: '',
    ...findable(str(b.negocio, 160)), phone_code: str(b.phone_code, 4).replace(/\D/g, ''),
    country: '', region: '', city: '', tz: '', browser_lang: '', device: '', referrer: '', landing: '', secs: 0,
    utm: Object.fromEntries(Object.entries((b.utm && typeof b.utm === 'object') ? b.utm as Record<string, unknown> : {}).slice(0, 6).map(([k, v]) => [str(k, 20), str(v, 100)])),
  };
  const m = (b.meta && typeof b.meta === 'object') ? b.meta as Record<string, unknown> : {};
  const cf = ((request as unknown as { cf?: Record<string, unknown> }).cf ?? {}) as Record<string, unknown>;
  a.country = str(cf.country, 4); a.region = str(cf.region, 60); a.city = str(b.city, 60) || str(cf.city, 60);
  a.tz = str(m.tz, 60) || str(cf.timezone, 60); a.browser_lang = str(m.lang, 20);
  a.device = deviceOf(request.headers.get('user-agent') ?? '', Number(m.sw) || 0);
  a.referrer = str(m.ref, 200); a.landing = str(m.landing, 300); a.secs = Math.max(0, Math.min(86400, Math.round(Number(m.secs) || 0)));
  const nd = a.phone.replace(/\D/g, '').length;
  const phoneOk = nd >= 8 && nd <= 15;
  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(a.email);
  if (isApp) {
    const s = SECTORS.find(x => x.k === b.sector), size = only(s?.k === 'tech' ? [SIZE_NONE, ...SIZE[market]] : SIZE[market], b.size);
    if (s) Object.assign(a, { sector: s.k, giro: only(s.sub, b.sub) || s.k, otro: s.sub.length ? '' : str(b.free, 80), anos: only(s.stage ?? STAGE, b.stage), ventas: size && `${market}-${size}`,
      dolor: some(s.pains, b.pains), know: some(knowOf(s), b.know), keeper: only(KEEPER, b.keeper), hero: b.hero === 'places' ? 'places' : 'poster', treinta: true, wa_optin: false });
    if (a.email && !emailOk) a.email = '';
    if (a.phone && !phoneOk) a.phone = '';            // optional now: a typo never blocks an application
  }
  if (onlyTally ? !(a.giro && a.negocio && emailOk) : !(a.sector && a.anos && a.ventas && a.nombre && a.negocio && emailOk)) return Response.json({ ok: false, error: 'fields' }, { status: 422 });

  const e = env as unknown as Env;
  if (!e.DB && !e.SOCIOS_APPLICATIONS) return Response.json({ ok: false, error: 'store' }, { status: 503 });
  const test = /smoke|test/i.test(a.utm.utm_source ?? '') || /^test/i.test(a.variant);
  const saved = await Promise.allSettled([
    e.DB?.prepare(`INSERT INTO applications (id, created_at, program, lang, variant, business, giro, giro_other, years, locations, revenue,
      channels, pains, name, phone, email, wants_30d, utm_source, utm_medium, utm_campaign, utm_content, status,
      website, instagram, phone_code, country, region, city, timezone, browser_lang, device, referrer, landing, form_secs,
      tools, giro_q, money, wa_optin, sector, know, keeper, hero)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(a.id, a.at, a.program, a.lang, a.variant || null, a.negocio || null, a.giro,
      a.otro || null, a.anos, a.sucursales, a.ventas, a.canales.join(','), a.dolor.join(','), a.nombre, a.phone || null, a.email || null,
      a.treinta ? 1 : 0, a.utm.utm_source ?? null, a.utm.utm_medium ?? null, a.utm.utm_campaign ?? null, a.utm.utm_content ?? null,
      test ? 'test' : 'new', a.website || null, a.instagram || null, a.phone_code || null, a.country || null, a.region || null,
      a.city || null, a.tz || null, a.browser_lang || null, a.device || null, a.referrer || null, a.landing || null, a.secs || null,
      a.tools.join(',') || null, a.giro_q || null, JSON.stringify(a.money), a.wa_optin ? 1 : 0,
      a.sector || null, a.know.join(',') || null, a.keeper || null, a.hero || null).run(),
    e.SOCIOS_APPLICATIONS?.put(`${lang}:${a.at}:${a.id}`, JSON.stringify(a), { expirationTtl: ONE_YEAR, metadata: { giro: a.giro, ventas: a.ventas, negocio: a.negocio.slice(0, 60) } }),
  ]);
  saved.forEach(x => { if (x.status === 'rejected') console.error('socios save failed:', String(x.reason).slice(0, 200)); });
  if (saved.every(x => x.status === 'rejected')) return Response.json({ ok: false, error: 'store' }, { status: 503 });

  const ctx = (locals as { cfContext?: { waitUntil(p: Promise<unknown>): void } }).cfContext;
  const later = async (jobs: Promise<unknown>[]) => { const all = Promise.allSettled(jobs); if (ctx) ctx.waitUntil(all); else await all; };
  const status = (tenant: string | null, st: string) => e.DB?.prepare('UPDATE applications SET tenant = ?, tally_status = ? WHERE id = ?').bind(tenant, st, a.id).run()
    .catch(err => console.error('tally status:', String(err).slice(0, 200))) ?? Promise.resolve();

  if (isApp) {
    const c = await postApplication(e, a);
    if (!c.ok) console.error('tally application:', c.error);
    // The experiment's guardrail: reported here, once, when the application is really saved.
    const visitor = cookies.get(VID)?.value ?? '', g = !test && /^[0-9a-f-]{36}$/.test(visitor) ? growth(visitor) : undefined;
    await later([alert(e, a, undefined, c), status(null, c.ok ? 'applied' : 'pending'),
      ...(g ? [g.track('application_submitted', { tags: { source: `${market}-${lang}` }, context: { version: 1, subject: { type: 'visitor', id: visitor } } })] : [])]);
    return Response.json({ ok: true, id: a.id, ...(c.ok ? { claim: c.claim, receipt: !!c.receipt } : {}) });
  }

  const t = await createTenant(e, a);
  if (!t.ok) console.error('tally tenant:', t.error);
  await later([alert(e, a, t), status(t.tenant ?? null, t.ok ? 'created' : 'pending')]);
  return Response.json(t.ok ? { ok: true, id: a.id, tenant: t.tenant, link: t.link } : { ok: true, id: a.id, tally: 'pending' });
};
