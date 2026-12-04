// Cal.com webhook: someone booked, moved or cancelled the 20-minute call (event "socios-20", link in e1 and e1b).
// Signed: X-Cal-Signature-256 = HMAC-SHA256(CAL_WEBHOOK_SECRET, raw body), hex. The application comes from the booking's
// metadata (the link carries metadata[application]=<id>), else from the attendee's email.
// Cal.com sends the invite and its own confirmation, so a booking here only stops the nudges, sets status 'call' and
// queues the reminder that morning (src/lib/sequence.ts booked()).
import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { booked, getApp, hmacHex, reviewUrl, telegram, unbooked, type App, type SeqEnv } from '../../lib/sequence';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const e = env as unknown as SeqEnv & { CAL_WEBHOOK_SECRET?: string };
  const raw = await request.text();
  if (!e.CAL_WEBHOOK_SECRET || !e.DB) return Response.json({ ok: false }, { status: 503 });
  const sig = (request.headers.get('x-cal-signature-256') ?? '').toLowerCase(), want = await hmacHex(e.CAL_WEBHOOK_SECRET, raw);
  if (sig.length !== want.length || [...want].reduce((x, c, i) => x | (c.charCodeAt(0) ^ sig.charCodeAt(i)), 0) !== 0) return Response.json({ ok: false }, { status: 401 });
  let b: { triggerEvent?: string; payload?: Record<string, unknown> };
  try { b = JSON.parse(raw); } catch { return Response.json({ ok: false }, { status: 400 }); }
  const p = b.payload ?? {}, meta = (p.metadata ?? {}) as Record<string, unknown>;
  const attendee = ((p.attendees as { email?: string }[] | undefined) ?? [])[0]?.email?.toLowerCase() ?? '';
  let a: App | null = meta.application ? await getApp(e, String(meta.application).replace(/[^a-z0-9]/gi, '').slice(0, 16)) : null;
  if (!a && attendee) {
    const { results = [] } = await e.DB.prepare('SELECT * FROM applications WHERE lower(email) = ? ORDER BY created_at DESC LIMIT 1').bind(attendee).all();
    a = (results[0] as App) ?? null;
  }
  if (!a) return Response.json({ ok: true, matched: false });                    // a booking that isn't an applicant's
  const start = Date.parse(String(p.startTime ?? ''));
  if (b.triggerEvent === 'BOOKING_CANCELLED') {
    await unbooked(e, a);
    await telegram(e, `📅 ${a.business || a.id} canceló la llamada.\nRevisar: ${await reviewUrl(e, a.id)}`).catch(() => false);
  } else if ((b.triggerEvent === 'BOOKING_CREATED' || b.triggerEvent === 'BOOKING_RESCHEDULED') && Number.isFinite(start)) {
    await booked(e, a, start, 'cal');
    const t = new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'America/Mexico_City' }).format(start);
    await telegram(e, `📅 ${a.business || a.id} agendó: ${t} (CDMX).\nRevisar: ${await reviewUrl(e, a.id)}`).catch(() => false);
  }
  return Response.json({ ok: true, matched: true });
};
