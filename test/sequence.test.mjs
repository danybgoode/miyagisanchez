// The review gate, the fit check and the applicant sequence, against a real SQLite database with the real migrations.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readdirSync, readFileSync } from 'node:fs';
import { fit } from '../src/lib/fit.ts';
import { firstSend, businessDay, render, invite, decline, booked, replied, runSequence, inbound, reviewKey, reviewOk, messagesOf, getApp, at } from '../src/lib/sequence.ts';

const MX = 'America/Mexico_City', MIN = 60_000;
function db() {
  const d = new DatabaseSync(':memory:');
  for (const f of readdirSync('migrations').sort()) d.exec(readFileSync(`migrations/${f}`, 'utf8'));
  return { d, prepare: q => ({ bind: (...v) => ({ all: async () => ({ results: d.prepare(q).all(...v) }), run: async () => d.prepare(q).run(...v) }) }) };
}
// A made-up applicant shaped like the first real one (a tortilla shop outside Mexico City, notebook books, tally created).
const XILO = { id: 'a1b2c3d4', created_at: '2026-12-04T11:56:21.292Z', program: 'socios-mx', lang: 'es', business: 'Tortillería La Prueba', giro: 'other', giro_other: 'Tortillería',
  years: '1-3', locations: 1, revenue: 'mx-b', pains: 'conseguir-clientes', name: 'Ana', phone: '+525500000000', email: 'ana@example.com', status: 'new',
  country: 'MX', city: 'Puebla', timezone: MX, form_secs: 202, tally_status: 'created', tenant: 'a1b2c3d4', sector: 'other', know: 'profit', keeper: 'libreta' };
const US = { ...XILO, id: 'aa11bb22', program: 'portfolio-us', lang: 'en', business: 'Pine Dental', name: 'Sam Lee', email: 'sam@pine.dental', phone: '', country: 'US',
  city: 'Austin', timezone: 'America/Chicago', revenue: 'us-c', years: '3-10', keeper: 'software', tally_status: 'applied', sector: 'health', giro: 'dental' };
const add = (D, r) => { const k = Object.keys(r); D.d.prepare(`INSERT INTO applications (${k}) VALUES (${k.map(() => '?')})`).run(...Object.values(r)); };
const env = D => ({ DB: D, RESEND_KEY: 'rk', TALLY_TENANTS_KEY: 'tk', TELEGRAM_REPORTS_BOT_TOKEN: 'b', TELEGRAM_REPORTS_CHAT_ID: 'c' });
function net() {
  const out = []; globalThis.fetch = async (u, o) => { const b = JSON.parse(o.body); out.push({ host: new URL(u).host, b, h: o.headers });
    return new Response(JSON.stringify({ id: `re_${out.length}`, ok: true }), { status: 200 }); };
  return out;
}
const local = (ms, tz = MX) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).format(ms);

test('fit: the tortilla shop is strong, and every point says why', () => {
  const F = fit(XILO);
  assert.equal(F.score, 87); assert.equal(F.band, 'strong'); assert.equal(F.flags.length, 0);
  assert.equal(F.lines.reduce((n, l) => n + l.max, 0), 100);
});
test('fit: junk, rushed, out of country and a two-person agency are flagged', () => {
  const F = fit({ ...XILO, business: 'test', form_secs: 20, country: 'CO', sector: 'agency', years: 't2' });
  assert.equal(F.band, 'weak');
  assert.ok(F.flags.some(f => f[1].includes('45 seconds')) && F.flags.some(f => f[1].includes('real')) && F.flags.some(f => f[1].includes('3+')));
  assert.equal(fit({ ...XILO, status: 'test' }).score, 0);
});
test('business hours in their zone, skipping weekends and holidays', () => {
  assert.equal(local(firstSend(Date.parse('2026-12-04T10:00:00-06:00'), MX)), 'Fri, 2026-12-04, 10:10');
  assert.equal(local(firstSend(Date.parse('2026-12-04T18:00:00-06:00'), MX)), 'Mon, 2026-12-07, 09:30');
  assert.equal(local(firstSend(Date.parse('2026-12-05T11:00:00-06:00'), MX)), 'Mon, 2026-12-07, 09:30');
  assert.equal(local(firstSend(Date.parse('2026-12-08T07:00:00-06:00'), MX)), 'Tue, 2026-12-08, 09:30');
  assert.equal(local(firstSend(Date.parse('2026-12-23T19:00:00-06:00'), MX)), 'Mon, 2026-12-28, 09:30');
  assert.equal(local(businessDay(Date.parse('2026-12-04T10:10:00-06:00'), 2, 10, 0, MX)), 'Tue, 2026-12-08, 10:00');
  assert.equal(local(at(2026, 12, 8, 9, 30, 'America/New_York'), 'America/New_York'), 'Tue, 2026-12-08, 09:30');
});
test('e1 in Spanish: his words, his city, two times, the booking link and his tally', () => {
  const m = render('e1', XILO, { personal: 'Vi tus reseñas en Google.', slots: [Date.parse('2026-12-08T14:00:00-06:00'), Date.parse('2026-12-09T15:00:00-06:00')] }, undefined, undefined, '+52 55 0000 0000');
  assert.equal(m.subject, 'Tortillería La Prueba · platiquemos 20 minutos');
  for (const s of ['Hola, Ana:', '#A1B2C3D4', 'ya armaste tu tally', 'Vi tus reseñas', 'martes, 8 de diciembre', '14:00', 'visitarte en Puebla',
    'si estás ganando', 'foto de la página de tu libreta', 'https://tally.despachobonsai.com/t/a1b2c3d4', 'metadata%5Bapplication%5D=a1b2c3d4', 'WhatsApp +52 55 0000 0000'])
    assert.ok(m.text.includes(s), s);
  assert.ok(m.html.includes('Subir mi libreta a mi tally'));
});
test('e1 in English for the US: their clock with its zone, no visit, no tally link before they have one', () => {
  const m = render('e1', US, { slots: [Date.parse('2026-12-08T14:00:00-06:00'), Date.parse('2026-12-09T15:00:00-06:00')] });
  assert.equal(m.subject, 'Pine Dental · let’s talk for 20 minutes');
  assert.ok(m.text.includes('Hi Sam,') && m.text.includes('CST') && m.text.includes('Looking forward to meeting you.'));
  assert.ok(!m.text.includes('visit') && !m.text.includes('/t/aa11bb22') && m.text.includes('link in your receipt'));
});
test('invite → e1 sends in their hours, a reply stops the nudges, nothing else goes', async () => {
  const D = db(), E = env(D), out = net(); add(D, XILO);
  const now = Date.parse('2026-12-04T10:00:00-06:00'), e1 = await invite(E, await getApp(E, XILO.id), { personal: '' }, now);
  assert.deepEqual((await messagesOf(E, XILO.id)).map(m => m.step), ['e1', 'e1b', 'wa']);
  assert.deepEqual(await runSequence(E, now), { due: 0, sent: 0 });                 // the undo window
  assert.deepEqual(await runSequence(E, e1), { due: 1, sent: 1 });
  const mail = out[0].b;
  assert.equal(mail.from, 'Daniel · Despacho Bonsai <daniel@despachobonsai.com>'); assert.deepEqual(mail.bcc, ['daniel@despachobonsai.com']);
  assert.equal(mail.headers['Message-ID'], '<a1b2c3d4.e1@despachobonsai.com>'); assert.equal(mail.reply_to, undefined);
  assert.equal((await getApp(E, XILO.id)).status, 'contacted');
  assert.equal(await inbound(E, 'Ana <Ana@Example.com>', 'Re: Tortillería La Prueba'), XILO.id);
  assert.ok(out.some(o => o.host === 'api.telegram.org' && o.b.text.includes('respondió')));
  const before = out.length; await runSequence(E, e1 + 10 * 86400_000);
  assert.equal(out.length, before);
  assert.deepEqual((await messagesOf(E, XILO.id)).map(m => [m.step, m.status]), [['e1', 'sent'], ['e1b', 'cancelled'], ['wa', 'cancelled']]);
});
test('no reply: e1b in the same thread on day 2, then the WhatsApp backup to Daniel on day 4', async () => {
  const D = db(), E = env(D), out = net(); add(D, XILO);
  const now = Date.parse('2026-12-04T10:00:00-06:00'); await invite(E, await getApp(E, XILO.id), {}, now);
  for (let t = now; t < now + 8 * 86400_000; t += 10 * MIN) await runSequence(E, t);
  const mails = out.filter(o => o.host === 'api.resend.com'), tg = out.filter(o => o.host === 'api.telegram.org');
  assert.equal(mails.length, 2); assert.equal(mails[1].b.subject, 'Re: Tortillería La Prueba · platiquemos 20 minutos');
  assert.equal(mails[1].b.headers['In-Reply-To'], '<a1b2c3d4.e1@despachobonsai.com>');
  assert.equal(tg.length, 1); assert.ok(tg[0].b.text.includes('https://wa.me/525500000000?text='));
  const m = await messagesOf(E, XILO.id);
  assert.equal(local(Date.parse(m.find(x => x.step === 'e1b').sent_at)).slice(0, 15), 'Tue, 2026-12-08');
});
test('a call booked by hand: confirmation, a reminder that morning, and no more nudges', async () => {
  const D = db(), E = env(D), out = net(); add(D, XILO);
  const now = Date.parse('2026-12-04T10:00:00-06:00'); await invite(E, await getApp(E, XILO.id), {}, now); await runSequence(E, now + 11 * MIN);
  await booked(E, await getApp(E, XILO.id), Date.parse('2026-12-08T14:00:00-06:00'), 'hand', now + 60 * MIN);
  for (let t = now + 60 * MIN; t < now + 6 * 86400_000; t += 10 * MIN) await runSequence(E, t);
  const subj = out.filter(o => o.host === 'api.resend.com').map(o => o.b.text.split('\n')[0]);
  assert.equal(subj.length, 3); assert.ok(subj[1].startsWith('Listo, Ana: martes, 8 de diciembre')); assert.ok(subj[2].includes('hoy platicamos a las 14:00'));
  const a = await getApp(E, XILO.id); assert.equal(a.status, 'call');
});
test('not a fit: one kind email the next business morning, with the reason in one line', async () => {
  const D = db(), E = env(D), out = net(); add(D, US);
  const now = Date.parse('2026-12-04T16:00:00-06:00'); await decline(E, await getApp(E, US.id), 'not_selling', '', now);
  for (let t = now; t < now + 4 * 86400_000; t += 10 * MIN) await runSequence(E, t);
  const m = out.filter(o => o.host === 'api.resend.com');
  assert.equal(m.length, 1); assert.equal(m[0].b.subject, 'Your application for Pine Dental');
  assert.ok(m[0].b.text.includes('already selling'));
  assert.equal(local(Date.parse((await messagesOf(E, US.id))[0].sent_at), 'America/Chicago').slice(0, 15), 'Mon, 2026-12-07');
  assert.equal((await getApp(E, US.id)).status, 'declined');
});
test('the review key opens one application only', async () => {
  const E = { TALLY_TENANTS_KEY: 'tk' }, k = await reviewKey(E, 'a1b2c3d4');
  assert.equal(k.length, 32); assert.ok(await reviewOk(E, 'a1b2c3d4', k));
  assert.ok(!(await reviewOk(E, 'aa11bb22', k))); assert.ok(!(await reviewOk({}, 'a1b2c3d4', k)));
});
