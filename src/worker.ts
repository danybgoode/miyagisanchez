// The Worker entry: Astro serves every request (fetch); the cron (wrangler.jsonc triggers) re-posts applications that
// reached D1 but not tally sends the two reminders an applicant without a tally gets, and copies claims from tally, every 10 minutes. The adapter honours a custom `main` (node_modules/@astrojs/cloudflare/dist/wrangler.js).
import { handle } from '@astrojs/cloudflare/handler';
import { remind, retryPending, syncClaims } from './lib/tally';

type Ctx = { waitUntil(p: Promise<unknown>): void };

export default {
  fetch: handle,
  async scheduled(_event: unknown, env: Parameters<typeof retryPending>[0], ctx: Ctx) {
    ctx.waitUntil(retryPending(env).then(r => { if (r.tried) console.log('tally retry', JSON.stringify(r)); })
      .catch(err => console.error('tally retry failed:', String(err).slice(0, 200))));
    ctx.waitUntil(syncClaims(env).then(r => { if (r.claimed) console.log('claims synced', JSON.stringify(r)); })
      .catch(err => console.error('claim sync failed:', String(err).slice(0, 200))));
    ctx.waitUntil(remind(env).then(r => { if (r.asked) console.log('reminders', JSON.stringify(r)); })
      .catch(err => console.error('reminders failed:', String(err).slice(0, 200))));
  },
};
