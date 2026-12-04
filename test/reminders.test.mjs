// The cron's reminders and retries against a real SQLite database with the real migrations. node --test test/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readdirSync, readFileSync } from 'node:fs';
import { remind, retryPending, syncClaims, syncStages, stageOf } from '../src/lib/tally.ts';
import { calendar, offer, PATHS } from '../src/data/apply.ts';
import { SECTORS, SIZE, STAGE, KNOW, KNOW_TECH, KEEPER } from '../src/data/bank.ts';

const NOON = Date.parse('2026-12-10T18:00:00Z'), DAY = 86400_000;            // 12:00 in Mexico City
function db() {
  const d = new DatabaseSync(':memory:');
  for (const f of readdirSync('migrations').sort()) d.exec(readFileSync(`migrations/${f}`, 'utf8'));
  return { d, prepare: q => ({ bind: (...v) => ({ all: async () => ({ results: d.prepare(q).all(...v) }), run: async () => d.prepare(q).run(...v) }) }) };
}
const add = (D, id, days, o = {}) => {
  const r = { program: 'socios-mx', lang: 'es', business: 'B', sector: 'food', name: 'Ana', email: `${id}@x.co`, status: 'new', tally_status: 'applied', ...o, id, created_at: new Date(NOON - days * DAY).toISOString() };
  const k = Object.keys(r); D.d.prepare(`INSERT INTO applications (${k}) VALUES (${k.map(() => '?')})`).run(...Object.values(r));
};
const get = (D, id) => D.d.prepare('SELECT * FROM applications WHERE id = ?').get(id);
function tally(answer) {
  const calls = []; globalThis.fetch = async (u, o) => { const b = JSON.parse(o.body); calls.push([new URL(u).pathname, b]); const a = answer(b, new URL(u).pathname); return new Response(JSON.stringify(a), { status: a.ok === undefined ? 500 : 200 }); };
  return calls;
}
const run = (D, now) => remind({ DB: D, TALLY_TENANTS_KEY: 'k' }, now);

test('day 3, then day 7, then never again', async () => {
  const D = db(), calls = tally(() => ({ ok: true, state: 'sent' })); add(D, 'a1', 2.9);
  await run(D, NOON); assert.equal(calls.length, 0);
  await run(D, NOON + 0.2 * DAY); assert.deepEqual(calls.map(c => c[1].n), [1]);
  for (let h = 1; h <= 60; h++) await run(D, NOON + 0.2 * DAY + h * 6 * 3600_000);
  assert.deepEqual(calls.map(c => c[1].n), [1, 2]);
  const r = get(D, 'a1'), days = t => (Date.parse(t) - Date.parse(r.created_at)) / DAY;
  assert.ok(days(r.nudge1_at) >= 3 && days(r.nudge2_at) >= 7);
});
test('never outside 10:00–18:00 in Mexico City', async () => {
  const D = db(), calls = tally(() => ({ ok: true, state: 'sent' })); add(D, 'a1', 4);
  for (const h of ['09:59', '18:00', '23:30', '00:10']) await run(D, Date.parse(`2026-12-10T${h}:00-06:00`));
  assert.equal(calls.length, 0); await run(D, Date.parse('2026-12-10T10:00:00-06:00')); assert.equal(calls.length, 1);
});
test('who is left alone', async () => {
  const D = db(), calls = tally(() => ({ ok: true, state: 'sent' }));
  add(D, 'declined', 4, { status: 'declined' }); add(D, 'test', 4, { status: 'test' }); add(D, 'partner', 4, { status: 'partner' }); add(D, 'nomail', 4, { email: null });
  add(D, 'created', 4, { tally_status: 'created' }); add(D, 'oldform', 4, { sector: null }); add(D, 'stale', 45);
  await run(D, NOON); assert.equal(calls.length, 0);
});
test('tally has the last word', async () => {
  const D = db(), say = { c: 'claimed', o: 'optout', h: 'has_tally' }, calls = tally(b => b.application === 'f' ? { ok: false, state: 'failed' } : { ok: true, state: say[b.application] });
  for (const id of ['c', 'o', 'h', 'f']) add(D, id, 4);
  await run(D, NOON); await run(D, NOON + 600_000);
  assert.equal(get(D, 'c').tally_status, 'created'); assert.equal(get(D, 'c').tenant, 'c');
  assert.equal(get(D, 'o').tally_status, 'no_reminders'); assert.equal(get(D, 'h').tally_status, 'no_reminders');
  assert.equal(calls.filter(c => c[1].application === 'f').length, 2); assert.equal(get(D, 'f').nudge1_at, null);
});
test('an application tally missed is handed over again, without creating an account', async () => {
  const D = db(), calls = tally((b, p) => p === '/api/applications' ? { ok: true, claim: 'https://t/crear#a=x', receipt: true } : { ok: true, tenant: b.application, link: 'https://t/t/x' });
  const now = new Date().toISOString(); add(D, 'app', 0, { tally_status: 'pending', know: 'profit', keeper: 'excel' }); add(D, 'tly', 0, { tally_status: 'pending', sector: null, program: 'tally-mx', giro: 'fonda' });
  D.d.prepare('UPDATE applications SET created_at = ?').run(now);
  await retryPending({ DB: D, TALLY_TENANTS_KEY: 'k' });
  assert.deepEqual(calls.map(c => c[0]).sort(), ['/api/applications', '/api/tenants']);
  assert.deepEqual(calls.find(c => c[0] === '/api/applications')[1].answers.know, ['profit']);
  assert.equal(get(D, 'app').tally_status, 'applied'); assert.equal(get(D, 'app').tenant, null); assert.equal(get(D, 'tly').tally_status, 'created');
});
test('the month on the page is always true', () => {
  const at = d => calendar(new Date(d)), m = c => [c.talk[1], c.measure[1], c.propose[1]];
  assert.deepEqual(m(at('2026-12-17T18:00:00Z')), ['December', 'January', 'February']);
  assert.deepEqual(m(at('2026-12-18T05:00:00Z')), ['December', 'January', 'February']);      // still the 17th in Mexico City
  assert.deepEqual(m(at('2026-12-18T18:00:00Z')), ['January', 'February', 'March']);
  assert.deepEqual(m(at('2027-11-30T18:00:00Z')), ['December', 'January', 'February']);
});
test('the language never changes the offer', () => {
  for (const mk of ['mx', 'us']) for (const l of ['es', 'en']) {
    const o = offer(mk, l, 5), all = JSON.stringify(o); assert.equal(o.path, PATHS[mk][l]); assert.doesNotMatch(all, /undefined|NaN/);
    assert.equal(/200,000/.test(all), mk === 'mx'); assert.equal(/40,000/.test(all), mk === 'us');
    const sum = o.puts.reduce((n, x) => n + Number(x.v.replace(/\D/g, '')), 0); assert.equal(sum, mk === 'mx' ? 200000 : 40000);
  }
});
test('every answer has a unique key that fits', () => {
  for (const o of [...SECTORS.flatMap(s => [s.sub, s.pains, s.stage ?? []]), SIZE.mx, SIZE.us, STAGE, KNOW, KNOW_TECH, KEEPER]) {
    assert.equal(new Set(o.map(x => x[0])).size, o.length); for (const x of o) { assert.equal(x.length, 3); assert.match(x[0], /^[a-z0-9+-]{1,24}$/i); }
  }
});

test('a claim reaches D1 within one cron run, with or without an email (the first real application, 4 Dec 2026)', async () => {
  const D = db(), calls = tally(b => ({ ok: true, states: Object.fromEntries(b.applications.map(id => [id, id === 'open' ? 'applied' : 'active'])) }));
  add(D, 'xilo', 0.01); add(D, 'nomail', 1, { email: null }); add(D, 'open', 1); add(D, 'old', 200); add(D, 'smoke', 0.5, { status: 'test' });
  const r = await syncClaims({ DB: D, TALLY_TENANTS_KEY: 'k' }, NOON);
  assert.deepEqual(r, { asked: 3, claimed: 2 });
  assert.equal(calls[0][0], '/api/applications/state');
  assert.deepEqual([get(D, 'xilo').tally_status, get(D, 'xilo').tenant], ['created', 'xilo']);
  assert.equal(get(D, 'nomail').tally_status, 'created');
  assert.equal(get(D, 'open').tally_status, 'applied');
  assert.equal(get(D, 'old').tally_status, 'applied');
});
test('claim sync: tally down changes nothing', async () => {
  const D = db(); tally(() => ({})); add(D, 'a1', 1);
  assert.deepEqual(await syncClaims({ DB: D, TALLY_TENANTS_KEY: 'k' }, NOON), { asked: 1, claimed: 0 });
  assert.equal(get(D, 'a1').tally_status, 'applied');
});
test('the card on their tally: every stage, from reading it to partners', () => {
  const s = (o, now = NOON) => stageOf({ id: 'a1b2c3d4', status: 'new', decision: null, call_at: null, ...o }, now);
  assert.equal(s({}).stage, 'review');
  assert.equal(s({ decision: 'invite' }).stage, 'review');                              // first email still in its undo window
  assert.deepEqual(s({ status: 'contacted', decision: 'invite' }), { stage: 'invite', book: 'https://cal.com/despachobonsai/socios-20?metadata%5Bapplication%5D=a1b2c3d4' });
  assert.deepEqual(s({ status: 'call', decision: 'invite', call_at: new Date(NOON + DAY).toISOString() }), { stage: 'call', call_at: new Date(NOON + DAY).toISOString() });
  assert.equal(s({ status: 'call', decision: 'invite', call_at: new Date(NOON - 3600_000).toISOString() }).stage, 'after_call');
  for (const st of ['measuring', 'proposal', 'partner']) assert.equal(s({ status: st, decision: 'invite' }).stage, st);
  for (const o of [{ status: 'declined', decision: 'decline' }, { status: 'hold', decision: 'hold' }, { status: 'test' }]) assert.equal(s(o).stage, 'none');
});
test('stage sync: only applicants with a tally, all of them every run, tally keeps what changed', async () => {
  const D = db(), calls = tally(b => ({ ok: true, changed: b.stages.length }));
  add(D, 'shop', 0.2, { tally_status: 'created', tenant: 'shop', status: 'contacted', decision: 'invite' });
  add(D, 'gone', 1, { tally_status: 'created', tenant: 'gone', status: 'declined', decision: 'decline' });
  add(D, 'notally', 1); add(D, 'old', 200, { tally_status: 'created', tenant: 'old' });
  assert.deepEqual(await syncStages({ DB: D, TALLY_TENANTS_KEY: 'k' }, NOON), { sent: 2, changed: 2 });
  assert.equal(calls[0][0], '/api/applications/stage');
  assert.deepEqual(calls[0][1].stages.map(x => [x.application, x.stage]), [['shop', 'invite'], ['gone', 'none']]);
  tally(() => ({})); assert.deepEqual(await syncStages({ DB: D, TALLY_TENANTS_KEY: 'k' }, NOON), { sent: 2, changed: 0 });
});
