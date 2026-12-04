// Every indexable page in both languages: the twins (src/data/site.ts), plus /socios and /portfolio with their kinds of business.
import type { APIRoute } from 'astro';
import { TWINS } from '../data/site';
import { AUDIENCES } from '../data/audiences';
import { pathOf } from '../data/apply';

const KINDS = Object.values(AUDIENCES).flatMap(a => (['mx', 'us'] as const).flatMap(m => (['es', 'en'] as const).map(l => pathOf(m, l, a))));

const PATHS = [...TWINS.flatMap(t => [t.en, t.es]), '/socios', '/socios/en', '/portfolio', '/portfolio/es', ...KINDS];
const SITE = 'https://despachobonsai.com';

export const GET: APIRoute = () => {
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PATHS.map(p => `  <url><loc>${SITE}${p === '/' ? '/' : p}</loc></url>`).join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
