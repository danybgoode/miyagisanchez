// Every indexable page. English for US teams, plus /negocios (Spanish, Mexico City owner-operators). The old /es twin redirects home.
import type { APIRoute } from 'astro';
import { CASES } from '../data/work';
import { AUDIENCES } from '../data/audiences';
import { pathOf } from '../data/apply';

const KINDS = Object.values(AUDIENCES).flatMap(a => (['mx', 'us'] as const).flatMap(m => (['es', 'en'] as const).map(l => pathOf(m, l, a))));

const PATHS = ['/', '/product-engineering', '/negocios', '/socios', '/socios/en', '/portfolio', '/portfolio/es', ...KINDS, '/tally', '/en/tally', '/work', ...CASES.map(c => `/work/${c.slug}`), '/privacy', '/terms', '/cookies'];
const SITE = 'https://despachobonsai.com';

export const GET: APIRoute = () => {
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PATHS.map(p => `  <url><loc>${SITE}${p === '/' ? '/' : p}</loc></url>`).join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
