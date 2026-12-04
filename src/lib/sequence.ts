// After applying: the emails Daniel sends, as a platform primitive. Spanish or English (the applicant's language),
// Mexico or the US (the program decides the promises), in the applicant's own time zone and business hours.
//
//   review    Daniel reads every application at /r/<id> (fit check: src/lib/fit.ts) and decides. Nothing is sent before.
//   invite    e1 now-ish (10-minute undo window, or the next business morning), e1b two business days later, and a
//             WhatsApp backup on day 4 as a Telegram tap-to-send for Daniel (never automatic)
//   stop      a reply (Email Worker on daniel@, src/worker.ts), a booking (Cal.com webhook or by hand) or a decision
//             cancels whatever is still scheduled
//   call      e2 (only when booked by hand: Cal.com sends its own confirmation) and e2b, a reminder that morning
//   decline   d1, the next business morning, kind and with the reason in one line
//
// From "Daniel · Despacho Bonsai <daniel@>", with a blind copy to daniel@ so each thread lives in his inbox too. Replies
// come back to daniel@ (personal mail); automated mail elsewhere replies to hola@. e1b, e2 and e2b reply to e1's thread.
// Sent by the Worker's cron (src/worker.ts → runSequence), every 10 minutes, through Resend (secret RESEND_KEY).
// The signature's WhatsApp is Daniel's number, a secret (DANIEL_WHATSAPP): this repository is public. Unset, the line is left out.

type Row = Record<string, unknown>;
export type D1 = { prepare(q: string): { bind(...v: unknown[]): { all(): Promise<{ results?: Row[] }>; run(): Promise<unknown>; first?(): Promise<Row | null> } } };
export type SeqEnv = {
  DB?: D1; RESEND_KEY?: string; REVIEW_SECRET?: string; TALLY_TENANTS_KEY?: string; CAL_LINK?: string; DANIEL_WHATSAPP?: string;
  TELEGRAM_REPORTS_BOT_TOKEN?: string; TELEGRAM_REPORTS_CHAT_ID?: string;
};
export type Step = 'e1' | 'e1b' | 'wa' | 'e2' | 'e2b' | 'd1';
type L = 0 | 1;

export const SITE = 'https://despachobonsai.com';
export const FROM = 'Daniel · Despacho Bonsai <daniel@despachobonsai.com>';
export const DANIEL = 'daniel@despachobonsai.com';
export const DANIEL_TZ = 'America/Mexico_City';
export const CAL = 'https://cal.com/despachobonsai/socios-20';
export const TALLY = 'https://tally.despachobonsai.com';
const MIN = 60_000, HOUR = 60 * MIN;
const UNDO = 10 * MIN;
const HOLIDAYS = new Set(['12-24', '12-25', '12-31', '01-01']);   // no applicant email lands on these

// ── time, in the applicant's zone ─────────────────────────────────────────────────────────────────────────────────────
export const zoneOf = (tz: unknown) => { const z = String(tz || ''); try { new Intl.DateTimeFormat('en', { timeZone: z }); return z || DANIEL_TZ; } catch { return DANIEL_TZ; } };
function parts(ms: number, tz: string) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false })
    .formatToParts(ms).map(x => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour % 24, mi: +p.minute, wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday) };
}
/** UTC ms for a wall-clock time in tz. */
export function at(y: number, m: number, d: number, h: number, mi: number, tz: string) {
  let t = Date.UTC(y, m - 1, d, h, mi);
  for (let i = 0; i < 2; i++) { const p = parts(t, tz); t -= Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi) - Date.UTC(y, m - 1, d, h, mi); }
  return t;
}
const workday = (y: number, m: number, d: number) => { const w = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); return w > 0 && w < 6 && !HOLIDAYS.has(`${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`); };
/** n business days after the local day of `from` (0 = the same day if it is one, else the next), at h:mi local. */
export function businessDay(from: number, n: number, h: number, mi: number, tz: string) {
  const p = parts(from, tz);
  let day = new Date(Date.UTC(p.y, p.m - 1, p.d)), left = n;
  const ok = () => workday(day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate());
  while (!ok()) day = new Date(day.getTime() + 86400_000);
  while (left > 0) { day = new Date(day.getTime() + 86400_000); if (ok()) left--; }
  return at(day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate(), h, mi, tz);
}
/** When e1 goes: in 10 minutes (Daniel can still undo) if that lands in their business hours, else 9:30 their next business morning. */
export function firstSend(now: number, tz: string) {
  const t = now + UNDO, p = parts(t, tz), today = workday(p.y, p.m, p.d);
  if (today && p.h >= 9 && (p.h < 17 || (p.h === 17 && p.mi < 30))) return t;
  if (today && p.h < 9) return at(p.y, p.m, p.d, 9, 30, tz);
  return businessDay(t, today ? 1 : 0, 9, 30, tz);
}
/** Two call times Daniel offers by default (his clock, early afternoon), two and three business days after e1. */
export const defaultSlots = (e1: number) => [businessDay(e1, 2, 14, 0, DANIEL_TZ), businessDay(e1, 3, 15, 0, DANIEL_TZ)];

export function when(ms: number, tz: string, l: L, short = false) {
  const o: Intl.DateTimeFormatOptions = short ? { weekday: 'long', hour: 'numeric', minute: '2-digit', timeZone: tz, hour12: l === 1 }
    : { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', timeZone: tz, hour12: l === 1 };
  if (l === 1 && !tz.startsWith('America/Mexico')) o.timeZoneName = 'short';
  const s = new Intl.DateTimeFormat(l ? 'en-US' : 'es-MX', o).format(ms);
  return l === 0 && tz !== DANIEL_TZ ? `${s} (tu hora)` : s;
}

// ── words ────────────────────────────────────────────────────────────────────────────────────────────────────────────
const KNOW: Record<string, [string, string]> = { profit: ['si estás ganando', 'whether you’re making money'], cash: ['si te alcanza para la nómina', 'whether you can make payroll'],
  owed: ['quién te debe', 'who owes you'], hire: ['si puedes contratar', 'whether you can hire'], price: ['si estás cobrando bien', 'whether you’re charging enough'], runway: ['cuánto tiempo te queda', 'how long you have'] };
export const REASONS: Record<string, [string, string, string]> = {   // [label on the review page, es line, en line]
  country: ['Fuera del país del programa', 'esta ronda es para negocios en {country}.', 'this round is for businesses in {country}.'],
  not_selling: ['Todavía no vende', 'buscamos negocios que ya estén vendiendo, y {biz} todavía está arrancando.', 'we’re looking for businesses that are already selling, and {biz} is still getting started.'],
  fit: ['No es lo que construimos', 'lo que más te estorba hoy no es algo que nosotros construyamos bien.', 'what’s most in your way today isn’t something we build well.'],
  other: ['Otra (escribe la razón)', '{text}', '{text}'],
};

export type App = Row & { id: string; lang?: string; program?: string; name?: string; business?: string; email?: string; phone?: string; city?: string;
  timezone?: string; know?: string; keeper?: string; tally_status?: string };
export type MsgData = { personal?: string; slots?: number[]; reason?: string; text?: string; callAt?: number; via?: 'cal' | 'hand' };
export type Mail = { subject: string; text: string; html: string };

const first = (a: App) => String(a.name || '').trim().split(/\s+/)[0] || '';
const biz = (a: App, l: L) => String(a.business || '').trim() || (l ? 'your business' : 'tu negocio');
const lang = (a: App): L => (a.lang === 'en' ? 1 : 0);
const us = (a: App) => a.program === 'portfolio-us';
export const calLink = (a: App, base = CAL) => `${base}?${new URLSearchParams({ name: String(a.name || ''), email: String(a.email || ''), 'metadata[application]': a.id })}`;
export const subjectOf = (a: App) => lang(a) ? `${biz(a, 1)} · let’s talk for 20 minutes` : `${biz(a, 0)} · platiquemos 20 minutos`;
const sign = (l: L, wa: string) => `${l ? 'Best' : 'Saludos'},\nDaniel\nDespacho Bonsai · despachobonsai.com${wa ? `\nWhatsApp ${wa}` : ''}`;

/** The text of one step. Paragraphs are separated by a blank line; a line that is only a URL becomes a button in HTML. */
export function words(step: Step, a: App, d: MsgData, now = Date.now(), cal = CAL, wa = ''): { subject: string; paras: string[]; button?: [string, string] } {
  const l = lang(a), tz = zoneOf(a.timezone), f = first(a), b = biz(a, l), id = `#${a.id.toUpperCase()}`;
  const hi = l ? (f ? `Hi ${f},` : 'Hi,') : (f ? `Hola, ${f}:` : 'Hola:');
  const claimed = a.tally_status === 'created', k = String(a.know || '').split(',').find(x => KNOW[x]);
  const link = calLink(a, cal), re = `Re: ${subjectOf(a)}`;
  if (step === 'e1') {
    const slots = (d.slots ?? defaultSlots(now)).slice(0, 2).map(s => `• ${when(s, tz, l)}`).join('\n');
    const tally: string[] = !claimed
      ? [l ? 'Meanwhile, if you’d like, you can create your tally from the link in your receipt. It’s free and changes nothing about your application.'
           : 'Mientras tanto, si quieres, puedes crear tu tally con el enlace de tu comprobante. Es gratis y no cambia nada de tu aplicación.']
      : [l ? `Meanwhile: ${k ? `you told us what you most want to know is ${KNOW[k][1]}, and ` : ''}your tally is ready to start answering it. ${a.keeper === 'libreta' ? 'Tonight, when you close, take a photo of your notebook page and upload it here:' : 'Open it and connect where your sales come from:'}`
           : `Mientras tanto: ${k ? `nos dijiste que lo que más quieres saber es ${KNOW[k][0]}, y ` : ''}tu tally ya está listo para empezar a responderlo. ${a.keeper === 'libreta' ? 'Esta noche, al cerrar, toma una foto de la página de tu libreta y súbela aquí:' : 'Ábrelo y conecta de dónde salen tus ventas:'}`,
         `${TALLY}/t/${a.id}`,
         a.keeper === 'libreta' ? (l ? 'Tap “Connect” on “Notebook photo”. It reads it in about 20 seconds, you check the numbers, and from then on it counts toward your monthly goal. The photo isn’t stored.'
           : 'Toca «Conectar» en «Foto de tu libreta». En unos 20 segundos la lee, tú revisas que esté bien y desde ese momento empieza a contar contra tu meta del mes. La foto no se guarda.')
           : (l ? 'If you get a couple of days in before we talk, we’ll be looking at your real numbers.' : 'Si para la llamada ya tienes un par de días, platicamos con tus números de verdad.')];
    const meet = us(a) ? (l ? 'Looking forward to meeting you.' : 'Me dará mucho gusto conocerte.')
      : (l ? `Depending on how this first call goes, we’ll see whether the next step is a visit${a.city ? ` in ${a.city}` : ''}. Looking forward to meeting you.`
           : `Según cómo nos vaya en esta primera plática, vemos si el siguiente paso es visitarte${a.city ? ` en ${a.city}` : ''}. Me dará mucho gusto conocerte.`);
    return { subject: subjectOf(a), button: claimed ? [`${TALLY}/t/${a.id}`, a.keeper === 'libreta' ? (l ? 'Upload my notebook to my tally →' : 'Subir mi libreta a mi tally →') : (l ? 'Open my tally →' : 'Abrir mi tally →')] : undefined,
      paras: [hi,
        l ? `I’m Daniel, from Despacho Bonsai. I read your application for ${b} (${id})${claimed ? ' and saw you’ve already set up your tally. Good start.' : '.'}`
          : `Soy Daniel, de Despacho Bonsai. Leí tu aplicación de ${b} (${id})${claimed ? ' y vi que ya armaste tu tally. Buen arranque.' : '.'}`,
        ...(d.personal?.trim() ? [d.personal.trim()] : []),
        (l ? `I’d like to get to know ${b} on a 20-minute call. How about:` : `Me gustaría conocer ${b} en una llamada de 20 minutos. Te propongo:`) + `\n\n${slots}`,
        l ? `Reply with the one that works, or suggest another. Or, if you prefer, pick a time yourself here: ${link}` : `Contesta con la que te quede, o propón otra. Si prefieres, escoge tú el horario aquí: ${link}`,
        meet, ...tally, sign(l, wa)] };
  }
  if (step === 'e1b') return { subject: re, paras: [l
    ? `${f || 'Hi'}, bumping this in case it got buried. Does any day this week or next work for 20 minutes? You can pick a time here:\n${link}\n\nOr just reply with one that suits you.`
    : `${f || 'Hola'}, te lo subo por si se perdió entre correos. ¿Te queda algún día esta semana o la próxima para platicar 20 minutos? Puedes escoger el horario aquí:\n${link}\n\nO contéstame con uno que te acomode.`, 'Daniel'] };
  if (step === 'e2') return { subject: re, paras: [l ? `All set, ${f}: ${when(d.callAt ?? now, tz, l)}.` : `Listo, ${f}: ${when(d.callAt ?? now, tz, l)}.`,
    a.phone ? (l ? `I’ll call you at ${a.phone}.` : `Te marco al ${a.phone}.`) : (l ? 'I’ll send you the video link a little before.' : 'Te mando el enlace de la videollamada un rato antes.'),
    l ? 'What we’ll cover: what a normal day looks like at ' + b + ', where more customers could come from, and how we’d measure the next 30 days.' : `Lo que vamos a ver: cómo es un día normal en ${b}, de dónde podrían venir más clientes y cómo mediríamos los próximos 30 días.`,
    l ? 'If anything changes, just reply to this email.\n\nDaniel' : 'Si algo cambia, contesta este correo.\n\nDaniel'] };
  if (step === 'e2b') {
    const hm = new Intl.DateTimeFormat(l ? 'en-US' : 'es-MX', { hour: 'numeric', minute: '2-digit', timeZone: tz, hour12: l === 1, ...(l && !tz.startsWith('America/Mexico') ? { timeZoneName: 'short' as const } : {}) }).format(d.callAt ?? now);
    return { subject: re, paras: [l ? `${f}, we’re talking today at ${hm}. If something moved, reply and we’ll change it.` : `${f}, hoy platicamos a las ${hm}. Si algo se movió, contéstame y lo cambiamos.`, 'Daniel'] };
  }
  if (step === 'd1') {
    const r = REASONS[d.reason ?? 'other'] ?? REASONS.other;
    const line = r[l + 1].replace('{biz}', b).replace('{text}', d.text?.trim() || '').replace('{country}', us(a) ? (l ? 'the US' : 'Estados Unidos') : (l ? 'Mexico' : 'México'));
    return { subject: l ? `Your application for ${b}` : `Tu aplicación de ${b}`, paras: [
      l ? `${f || 'Hi'}, thank you for applying with ${b}. We read it carefully and, for now, we won’t be able to come in as partners: ${line}` : `${f || 'Hola'}, gracias por aplicar con ${b}. La leímos con calma y por ahora no vamos a poder entrar como socios: ${line}`,
      ...(claimed ? [l ? 'Your tally is still yours, and free: use it as much as you like.' : 'Tu tally sigue siendo tuyo y gratis: úsalo todo lo que quieras.'] : []),
      l ? 'When the next round opens, you’ll be one of the first people I write to.' : 'Cuando abramos la siguiente ronda, eres de los primeros a los que escribo.', 'Daniel'] };
  }
  // wa: the text Daniel sends from his phone
  return { subject: '', paras: [l ? `Hi ${f}, it’s Daniel from Despacho Bonsai. I emailed you about your application for ${b}, but sometimes it lands in spam. Could we talk for 20 minutes this week? We can also sort it out here.`
    : `Hola ${f}, soy Daniel de Despacho Bonsai. Te escribí al correo sobre tu aplicación de ${b}, pero a veces se va a spam. ¿Te late platicar 20 minutos esta semana? Por aquí también nos ponemos de acuerdo.`] };
}

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const linkify = (s: string) => esc(s).replace(/https?:\/\/[^\s<]+/g, u => `<a href="${u}" style="color:#0E0E0E">${u.length > 60 ? u.replace(/^https?:\/\//, '').split('?')[0] : u}</a>`).replace(/\n/g, '<br>');
export function render(step: Step, a: App, d: MsgData, now = Date.now(), cal = CAL, wa = ''): Mail {
  const w = words(step, a, d, now, cal, wa);
  const html = '<div style="font:15px/1.55 -apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#0E0E0E;max-width:560px">' + w.paras.map(p =>
    w.button && p === w.button[0] ? `<p style="margin:0 0 16px"><a href="${esc(p)}" style="display:inline-block;background:#CDE030;color:#0E0E0E;border:1.5px solid #0E0E0E;padding:10px 14px;font-weight:700;text-decoration:none">${esc(w.button[1])}</a></p>`
      : `<p style="margin:0 0 16px">${linkify(p)}</p>`).join('') + '</div>';
  return { subject: w.subject, text: w.paras.join('\n\n'), html };
}

// ── the review link ──────────────────────────────────────────────────────────────────────────────────────────────────
async function hmac(secret: string, msg: string) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(msg)))].map(b => b.toString(16).padStart(2, '0')).join('');
}
const reviewSecret = (e: SeqEnv) => e.REVIEW_SECRET || (e.TALLY_TENANTS_KEY ? `review:${e.TALLY_TENANTS_KEY}` : '');
export async function reviewKey(e: SeqEnv, id: string) { const s = reviewSecret(e); return s ? (await hmac(s, `review:${id}`)).slice(0, 32) : ''; }
export async function reviewUrl(e: SeqEnv, id: string) { const k = await reviewKey(e, id); return k ? `${SITE}/r/${id}?k=${k}` : ''; }
export async function reviewOk(e: SeqEnv, id: string, k: string) {
  const want = await reviewKey(e, id);
  if (!want || !k || k.length !== want.length) return false;
  let x = 0; for (let i = 0; i < want.length; i++) x |= want.charCodeAt(i) ^ k.charCodeAt(i); return x === 0;
}
export async function hmacHex(secret: string, body: string) { return hmac(secret, body); }

// ── storage ──────────────────────────────────────────────────────────────────────────────────────────────────────────
const iso = (ms: number) => new Date(ms).toISOString();
async function queue(e: SeqEnv, appId: string, step: Step, channel: 'email' | 'task', sendAt: number, data: MsgData = {}) {
  await e.DB!.prepare(`INSERT INTO messages (id, application_id, step, channel, send_at, status, data, attempts, created_at) VALUES (?, ?, ?, ?, ?, 'scheduled', ?, 0, ?)
    ON CONFLICT(application_id, step) DO UPDATE SET send_at = excluded.send_at, status = 'scheduled', data = excluded.data, attempts = 0, error = NULL WHERE messages.status != 'sent'`)
    .bind(`${appId}.${step}`, appId, step, channel, iso(sendAt), JSON.stringify(data), iso(Date.now())).run();
}
export async function cancel(e: SeqEnv, appId: string, steps: Step[]) {
  if (!steps.length) return;
  await e.DB!.prepare(`UPDATE messages SET status = 'cancelled' WHERE application_id = ? AND status = 'scheduled' AND step IN (${steps.map(() => '?').join(',')})`).bind(appId, ...steps).run();
}
export async function getApp(e: SeqEnv, id: string): Promise<App | null> {
  const { results = [] } = await e.DB!.prepare('SELECT * FROM applications WHERE id = ?').bind(id).all();
  return (results[0] as App) ?? null;
}
export async function messagesOf(e: SeqEnv, id: string) {
  const { results = [] } = await e.DB!.prepare('SELECT * FROM messages WHERE application_id = ? ORDER BY send_at').bind(id).all();
  return results;
}

// ── decisions (the review page) and events (Email Worker, Cal.com) ───────────────────────────────────────────────────
export async function invite(e: SeqEnv, a: App, d: { personal?: string; slots?: number[] }, now = Date.now()) {
  const tz = zoneOf(a.timezone), e1 = firstSend(now, tz);
  const slots = (d.slots ?? []).filter(s => Number.isFinite(s) && s > e1).slice(0, 2);
  await queue(e, a.id, 'e1', 'email', e1, { personal: (d.personal ?? '').slice(0, 600), slots: slots.length === 2 ? slots : defaultSlots(e1) });
  await queue(e, a.id, 'e1b', 'email', businessDay(e1, 2, 10, 0, tz));
  if (String(a.phone || '').replace(/\D/g, '').length >= 8) await queue(e, a.id, 'wa', 'task', businessDay(e1, 4, 12, 0, tz));
  await e.DB!.prepare("UPDATE applications SET decision = 'invite', decided_at = ?, status = CASE WHEN status IN ('new', 'hold') THEN 'new' ELSE status END WHERE id = ?").bind(iso(now), a.id).run();
  return e1;
}
export async function decline(e: SeqEnv, a: App, reason: string, text: string, now = Date.now()) {
  await cancel(e, a.id, ['e1', 'e1b', 'wa', 'e2', 'e2b']);
  const r = REASONS[reason] ? reason : 'other';
  await queue(e, a.id, 'd1', 'email', businessDay(now + UNDO, 1, 10, 0, zoneOf(a.timezone)), { reason: r, text: text.slice(0, 300) });
  await e.DB!.prepare("UPDATE applications SET decision = 'decline', decided_at = ?, decline_reason = ?, status = 'declined' WHERE id = ?").bind(iso(now), r, a.id).run();
}
export async function hold(e: SeqEnv, a: App, now = Date.now()) {
  await cancel(e, a.id, ['e1', 'e1b', 'wa', 'd1']);
  await e.DB!.prepare("UPDATE applications SET decision = 'hold', decided_at = ?, status = 'hold' WHERE id = ?").bind(iso(now), a.id).run();
}
/** Back to "not decided": cancels everything still scheduled (what was sent stays sent). */
export async function undo(e: SeqEnv, a: App) {
  await cancel(e, a.id, ['e1', 'e1b', 'wa', 'e2', 'e2b', 'd1']);
  await e.DB!.prepare("UPDATE applications SET decision = NULL, decided_at = NULL, decline_reason = NULL, status = CASE WHEN status IN ('declined', 'hold') THEN 'new' ELSE status END WHERE id = ?").bind(a.id).run();
}
export async function replied(e: SeqEnv, a: App, now = Date.now()) {
  await cancel(e, a.id, ['e1b', 'wa']);
  await e.DB!.prepare('UPDATE applications SET replied_at = COALESCE(replied_at, ?) WHERE id = ?').bind(iso(now), a.id).run();
}
export async function booked(e: SeqEnv, a: App, callAt: number, via: 'cal' | 'hand', now = Date.now()) {
  await cancel(e, a.id, ['e1b', 'wa', 'e2', 'e2b']);
  const tz = zoneOf(a.timezone), p = parts(callAt, tz), morning = at(p.y, p.m, p.d, 8, 30, tz);
  if (via === 'hand') await queue(e, a.id, 'e2', 'email', now + 5 * MIN, { callAt, via });
  if (morning > now && callAt - morning >= 2 * HOUR) await queue(e, a.id, 'e2b', 'email', morning, { callAt, via });
  await e.DB!.prepare("UPDATE applications SET booked_at = ?, call_at = ?, status = CASE WHEN status IN ('new', 'contacted', 'hold') THEN 'call' ELSE status END WHERE id = ?").bind(iso(now), iso(callAt), a.id).run();
}
export async function unbooked(e: SeqEnv, a: App) {
  await cancel(e, a.id, ['e2', 'e2b']);
  await e.DB!.prepare("UPDATE applications SET booked_at = NULL, call_at = NULL, status = CASE WHEN status = 'call' THEN 'contacted' ELSE status END WHERE id = ?").bind(a.id).run();
}

// ── sending (the cron) ───────────────────────────────────────────────────────────────────────────────────────────────
async function telegram(e: SeqEnv, text: string) {
  if (!e.TELEGRAM_REPORTS_BOT_TOKEN || !e.TELEGRAM_REPORTS_CHAT_ID) return false;
  const r = await fetch(`https://api.telegram.org/bot${e.TELEGRAM_REPORTS_BOT_TOKEN}/sendMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: e.TELEGRAM_REPORTS_CHAT_ID, text, disable_web_page_preview: true }) });
  return r.ok;
}
export { telegram };
const threadId = (a: App) => `<${a.id}.e1@despachobonsai.com>`;

async function sendOne(e: SeqEnv, m: Row, a: App, now: number): Promise<{ ok: boolean; id?: string; error?: string; skip?: string }> {
  const step = m.step as Step, d = JSON.parse(String(m.data || '{}')) as MsgData;
  // A step that no longer makes sense is cancelled, not sent.
  if ((step === 'e1b' || step === 'wa') && (a.replied_at || a.booked_at || a.decision !== 'invite')) return { ok: false, skip: 'stopped' };
  if (step === 'e1' && a.decision !== 'invite') return { ok: false, skip: 'not invited' };
  if (step === 'd1' && a.decision !== 'decline') return { ok: false, skip: 'not declined' };
  if ((step === 'e2' || step === 'e2b') && (!a.call_at || Math.abs(Date.parse(String(a.call_at)) - (d.callAt ?? 0)) > MIN)) return { ok: false, skip: 'call moved' };
  if (step === 'wa') {
    const digits = String(a.phone || '').replace(/\D/g, ''), text = words('wa', a, d).paras[0];
    const ok = await telegram(e, `📱 ${a.business || a.id}: sin respuesta al correo en 4 días hábiles. WhatsApp de respaldo (toca y envía):\nhttps://wa.me/${digits}?text=${encodeURIComponent(text)}\n\nRevisar: ${await reviewUrl(e, a.id)}`);
    return ok ? { ok: true, id: 'telegram' } : { ok: false, error: 'telegram not configured' };
  }
  if (!e.RESEND_KEY) return { ok: false, error: 'RESEND_KEY not set' };
  if (!a.email) return { ok: false, skip: 'no email' };
  const mail = render(step, a, d, now, e.CAL_LINK || CAL, e.DANIEL_WHATSAPP || '');
  const threaded = step === 'e1b' || step === 'e2' || step === 'e2b';            // replies in e1's thread
  const headers: Record<string, string> = step === 'e1' ? { 'Message-ID': threadId(a) } : threaded ? { 'In-Reply-To': threadId(a), References: threadId(a) } : {};
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: `Bearer ${e.RESEND_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': String(m.id) },
    body: JSON.stringify({ from: FROM, to: [a.email], bcc: [DANIEL], subject: mail.subject, text: mail.text, html: mail.html, headers }),
  });
  const j = await r.json().catch(() => ({})) as { id?: string; message?: string };
  return r.ok ? { ok: true, id: j.id } : { ok: false, error: `resend ${r.status} ${j.message ?? ''}`.trim() };
}

/** Everything due, at most 20 a run. A failure is tried again next run, five times, then marked failed and Daniel is told. */
export async function runSequence(e: SeqEnv, now = Date.now()): Promise<{ due: number; sent: number }> {
  if (!e.DB) return { due: 0, sent: 0 };
  const { results = [] } = await e.DB.prepare("SELECT * FROM messages WHERE status = 'scheduled' AND send_at <= ? ORDER BY send_at LIMIT 20").bind(iso(now)).all();
  let sent = 0;
  for (const m of results) {
    const a = await getApp(e, String(m.application_id));
    const r = a ? await sendOne(e, m, a, now) : { ok: false, skip: 'gone' };
    if (r.ok) {
      sent++;
      await e.DB.prepare("UPDATE messages SET status = 'sent', sent_at = ?, provider_id = ?, attempts = attempts + 1 WHERE id = ?").bind(iso(now), r.id ?? null, m.id).run();
      if (m.step === 'e1') await e.DB.prepare("UPDATE applications SET status = 'contacted' WHERE id = ? AND status IN ('new', 'hold')").bind(m.application_id).run();
    } else if (r.skip) {
      await e.DB.prepare("UPDATE messages SET status = 'cancelled', error = ? WHERE id = ?").bind(r.skip, m.id).run();
    } else {
      const n = Number(m.attempts || 0) + 1, dead = n >= 5;
      await e.DB.prepare('UPDATE messages SET attempts = ?, error = ?, status = ? WHERE id = ?').bind(n, r.error ?? '?', dead ? 'failed' : 'scheduled', m.id).run();
      if (dead) await telegram(e, `⚠️ No se pudo enviar ${m.step} a ${a?.business || m.application_id}: ${r.error}`).catch(() => false);
    }
  }
  return { due: results.length, sent };
}

/** The Email Worker: a message reached daniel@. If it comes from an applicant we wrote to, stop the nudges and tell Daniel. */
export async function inbound(e: SeqEnv, from: string, subject: string, now = Date.now()) {
  if (!e.DB) return null;
  const addr = (from.match(/<([^>]+)>/)?.[1] ?? from).trim().toLowerCase();
  if (!addr || addr.endsWith('@despachobonsai.com')) return null;
  const { results = [] } = await e.DB.prepare("SELECT * FROM applications WHERE lower(email) = ? AND decision IS NOT NULL ORDER BY created_at DESC LIMIT 1").bind(addr).all();
  const a = results[0] as App | undefined;
  if (!a) return null;
  if (!a.replied_at) await replied(e, a, now);
  await telegram(e, `✉️ ${a.business || a.id} respondió: «${subject.slice(0, 120)}»\nRevisar: ${await reviewUrl(e, a.id)}`).catch(() => false);
  return a.id;
}
