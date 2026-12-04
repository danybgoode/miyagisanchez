// The Worker entry: Astro serves every request (fetch); the cron (wrangler.jsonc triggers) re-posts applications that
// reached D1 but not tally, sends the two reminders an applicant without a tally gets, copies claims from tally, tells tally each applicant's stage (the card on their tally) and sends the applicant sequence (src/lib/sequence.ts), every 10 minutes; email() reads replies to daniel@. The adapter honours a custom `main` (node_modules/@astrojs/cloudflare/dist/wrangler.js).
import { handle } from '@astrojs/cloudflare/handler';
import { remind, retryPending, syncClaims, syncStages } from './lib/tally';
import { inbound, runSequence, type SeqEnv } from './lib/sequence';

type Ctx = { waitUntil(p: Promise<unknown>): void };

export default {
  fetch: handle,
  async scheduled(_event: unknown, env: Parameters<typeof retryPending>[0], ctx: Ctx) {
    ctx.waitUntil(retryPending(env).then(r => { if (r.tried) console.log('tally retry', JSON.stringify(r)); })
      .catch(err => console.error('tally retry failed:', String(err).slice(0, 200))));
    ctx.waitUntil(syncClaims(env).then(r => { if (r.claimed) console.log('claims synced', JSON.stringify(r)); })
      .catch(err => console.error('claim sync failed:', String(err).slice(0, 200))));
    ctx.waitUntil(syncStages(env).then(r => { if (r.changed) console.log('stages synced', JSON.stringify(r)); })
      .catch(err => console.error('stage sync failed:', String(err).slice(0, 200))));
    ctx.waitUntil(remind(env).then(r => { if (r.asked) console.log('reminders', JSON.stringify(r)); })
      .catch(err => console.error('reminders failed:', String(err).slice(0, 200))));
    ctx.waitUntil(runSequence(env as unknown as SeqEnv).then(r => { if (r.due) console.log('sequence', JSON.stringify(r)); })
      .catch(err => console.error('sequence failed:', String(err).slice(0, 200))));
  },
  // Email Routing → this Worker, for daniel@ only (Cloudflare dashboard: Email → Routing rules → daniel@ → Send to a Worker).
  // It forwards everything exactly as the old rule did (to the verified inbox, secret ALERT_EMAIL_TO), then, if the sender
  // is an applicant we wrote to, stops their reminders and tells Daniel. Forwarding comes first and a failure there
  // throws, so nothing is ever silently dropped.
  async email(message: { from: string; headers: Headers; forward(to: string): Promise<unknown> }, env: SeqEnv & { ALERT_EMAIL_TO?: string }, ctx: Ctx) {
    if (!env.ALERT_EMAIL_TO) throw new Error('ALERT_EMAIL_TO not set: refusing to accept mail we cannot forward');
    await message.forward(env.ALERT_EMAIL_TO);
    const from = message.headers.get('from') || message.from;
    ctx.waitUntil(inbound(env, from, message.headers.get('subject') ?? '').catch(err => console.error('inbound failed:', String(err).slice(0, 200))));
  },
};
