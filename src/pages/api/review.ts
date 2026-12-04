// The review page's actions (src/pages/r/[id].astro). Signed by the link Daniel gets in each new-application alert:
// the key is an HMAC of the application id (src/lib/sequence.ts reviewKey), so it opens one application and nothing else.
//   preview  the e1 (or d1) exactly as it would go, with the personal line and times typed so far
//   invite | decline | hold | undo | replied | booked   (see src/lib/sequence.ts)
// Times from the page are wall-clock in Daniel's zone (datetime-local inputs), "YYYY-MM-DDTHH:mm".
import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { at, booked, decline, DANIEL_TZ, firstSend, getApp, hold, invite, render, replied, reviewOk, undo, zoneOf, CAL, type SeqEnv } from '../../lib/sequence';

export const prerender = false;

const local = (v: unknown) => {
  const m = String(v ?? '').match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
  return m ? at(+m[1], +m[2], +m[3], +m[4], +m[5], DANIEL_TZ) : NaN;
};

export const POST: APIRoute = async ({ request }) => {
  let b: Record<string, unknown>;
  try { b = await request.json() as Record<string, unknown>; } catch { return Response.json({ ok: false, error: 'json' }, { status: 400 }); }
  const e = env as unknown as SeqEnv, id = String(b.id ?? '').replace(/[^a-z0-9]/gi, '').slice(0, 16);
  if (!e.DB || !(await reviewOk(e, id, String(b.k ?? '')))) return Response.json({ ok: false, error: 'key' }, { status: 403 });
  const a = await getApp(e, id);
  if (!a) return Response.json({ ok: false, error: 'gone' }, { status: 404 });
  const personal = String(b.personal ?? '').slice(0, 600), slots = (Array.isArray(b.slots) ? b.slots : []).map(local).filter(Number.isFinite);
  const reason = String(b.reason ?? 'other'), text = String(b.text ?? '').slice(0, 300), now = Date.now();
  switch (b.action) {
    case 'preview': {
      const d1 = b.step === 'd1', m = render(d1 ? 'd1' : 'e1', a, d1 ? { reason, text } : { personal, slots: slots.length === 2 ? slots : undefined }, firstSend(now, zoneOf(a.timezone)), e.CAL_LINK || CAL, e.DANIEL_WHATSAPP || '');
      return Response.json({ ok: true, subject: m.subject, text: m.text });
    }
    case 'invite': return Response.json({ ok: true, at: new Date(await invite(e, a, { personal, slots }, now)).toISOString() });
    case 'decline': await decline(e, a, reason, text, now); return Response.json({ ok: true });
    case 'hold': await hold(e, a, now); return Response.json({ ok: true });
    case 'undo': await undo(e, a); return Response.json({ ok: true });
    case 'replied': await replied(e, a, now); return Response.json({ ok: true });
    case 'booked': {
      const c = local(b.callAt);
      if (!Number.isFinite(c) || c < now) return Response.json({ ok: false, error: 'time' }, { status: 422 });
      await booked(e, a, c, 'hand', now); return Response.json({ ok: true });
    }
  }
  return Response.json({ ok: false, error: 'action' }, { status: 422 });
};
