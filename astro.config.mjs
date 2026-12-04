// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

const MIYAGI_SELL = 'https://miyagisanchez.com/mx/vende';

// Two languages, one page each: the map is src/data/site.ts.
// Redirects cover every URL the old sites served (including /academy and /hire),
// each pointing at its final destination in one hop; the adapter turns them into 301s.
// Hosted on Cloudflare Workers (static assets only), deployed by .github/workflows/deploy.yml.
// No sessions and no Images binding: nothing here uses either, and each would make the deploy provision one.
export default defineConfig({
  site: 'https://despachobonsai.com',
  trailingSlash: 'never',
  adapter: cloudflare({ imageService: 'passthrough' }),
  session: false,
  build: { inlineStylesheets: 'always' },
  redirects: {
    '/index.html': '/',
    '/privacy.html': '/privacy',
    '/terms.html': '/terms',
    '/cookies.html': '/cookies',
    '/bonsai-academy.html': '/',
    '/bonsai-academy': '/',
    '/bonsai-os.html': '/',
    '/bonsai-os': '/',
    '/bonsai-commerce.html': MIYAGI_SELL,
    '/bonsai-commerce': MIYAGI_SELL,
    '/commerce.html': MIYAGI_SELL,
    '/commerce': MIYAGI_SELL,
    '/agency.html': '/',
    '/agency': '/',
    '/creators.html': '/',
    '/creators': '/',
    '/merchants.html': '/',
    '/merchants': '/',
    '/executive-agent.html': '/',
    '/executive-agent': '/',
    '/screencast.html': '/',
    '/screencast': '/',
    '/academy': '/',
    '/hire': '/',
    // The tally's front door lives in tally itself (same Clerk account, same page as the tally).
    '/entrar': { status: 302, destination: 'https://tally.despachobonsai.com/entrar?lang=es' },
    '/en/entrar': { status: 302, destination: 'https://tally.despachobonsai.com/entrar?lang=en' },
    // /es is the Spanish site again (2026-12). These are addresses the first Spanish site used.
    '/es/work': '/es/trabajo',
    '/es/academy': '/es',
    '/es/hire': '/es/fde',
    '/es/privacy': '/es/privacidad',
    '/es/terms': '/es/terminos',
  },
});
