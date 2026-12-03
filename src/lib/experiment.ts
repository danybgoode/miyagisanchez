// Homepage A/B (Golden Frijoles project `despachobonsai`, experiment `pe_home_copy_test`, flag `landing.pe_home_enabled`).
// A = product management homepage (Studio), B = product engineering homepage (Engineering). Split 50/50 by the experiment.
// A second one runs on /socios and /portfolio (heroVersion, below). Both share the visitor cookie and this code.
// Kept deliberately small: one flag read on the server, one exposure event, one first-party visitor cookie. No keys reach
// the browser; the browser reports contacts through /api/e, which forwards them here.
//
// Who is NOT counted (they get a fixed version and no exposure):
// - visitors who arrived through a LinkedIn ad page (/product-engineering sets `db_pe=1`): they keep B, so nobody is
//   switched from "engineering" to "management" mid-visit
// - links to the old product management ad variants (/?v=founder etc.): they keep A
// - bots and uptime checks: A. Matched by user agent, and anything that is not a browser navigation
//   (no `Sec-Fetch-Mode: navigate`) is not counted either: tally's own uptime probes (`tally-uptime/1`, one a minute
//   from the VM and one from the edge) slipped past the user-agent list and were ~all of v1's exposures.
import { env } from 'cloudflare:workers';
import { createFlagProvider, createGrowthEngineClient, experimentForResolution, type FlagProvider } from '@golden-frijoles/sdk';
import { VARIANTS } from '../data/offer';

export const FLAG = 'landing.pe_home_enabled';
export const VID = 'db_vid';
export const AD_PAGE = 'db_pe';
const ENVIRONMENT = 'production' as const;
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|linkedin|whatsapp|curl|wget|python|headless|lighthouse|monitor|uptime|tally|probe|check|http-client|okhttp|axios|node-fetch|undici|go-http|java\//i;

type Cfg = { url?: string; readKey?: string; ingestKey?: string };
const cfg = (): Cfg => {
  const e = env as unknown as Record<string, string | undefined>;
  return { url: e.GOLDEN_FRIJOLES_URL || undefined, readKey: e.GOLDEN_FRIJOLES_FLAG_READ_KEY, ingestKey: e.GROWTH_ENGINE_API_KEY };
};

// One provider per isolate, refreshed on demand (Workers can't keep a background timer). A failed or slow refresh
// falls back to A, never to an error page.
let provider: FlagProvider | undefined;
let lastRefresh = 0;
async function flags(): Promise<FlagProvider | undefined> {
  const c = cfg();
  if (!c.readKey) return undefined;
  provider ??= createFlagProvider({ baseUrl: c.url, flagReadKey: c.readKey, refreshIntervalMs: 0, refreshTimeoutMs: 1500, environment: ENVIRONMENT });
  if (Date.now() - lastRefresh > 60_000 || provider.getStatus().state !== 'READY') {
    lastRefresh = Date.now();
    await provider.refresh();
  }
  return provider;
}

export const growth = (visitor: string) => {
  const c = cfg();
  return c.ingestKey ? createGrowthEngineClient({ apiKey: c.ingestKey, baseUrl: c.url, userId: visitor }) : undefined;
};

type AstroLike = {
  request: Request;
  url: URL;
  cookies: { get(n: string): { value: string } | undefined; set(n: string, v: string, o: Record<string, unknown>): void };
  locals: { cfContext?: { waitUntil(p: Promise<unknown>): void } };
};

/** A person opening a page, not a bot, a probe, a link preview or a prefetch. */
const isPerson = (req: Request) => !BOT.test(req.headers.get('user-agent') || '') && req.headers.get('sec-fetch-mode') === 'navigate';

/** Puts this visitor in the flag's experiment: sets the visitor cookie, reads the flag, records the exposure in the background. */
async function assign(Astro: AstroLike, flag: string): Promise<boolean> {
  let visitor = Astro.cookies.get(VID)?.value;
  if (!visitor || !/^[0-9a-f-]{36}$/.test(visitor)) visitor = crypto.randomUUID();
  Astro.cookies.set(VID, visitor, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax', secure: true, httpOnly: true });
  try {
    const p = await flags();
    if (!p) return false;
    const d = p.resolveBooleanEvaluation(flag, false, { targetingKey: visitor });
    const experiment = experimentForResolution(d);
    const g = growth(visitor);
    const snapshotVersion = p.getStatus().snapshotVersion;
    if (g && experiment && d.flagVersion !== undefined && d.variant && snapshotVersion !== undefined) {
      const sent = g.trackFlagEvaluation({
        flagKey: flag, flagVersion: d.flagVersion, variant: d.variant, reason: d.reason ?? 'unknown', snapshotVersion,
        environment: ENVIRONMENT, subject: { type: 'visitor', id: visitor }, experiment,
      });
      Astro.locals.cfContext?.waitUntil(sent);
    }
    return d.value;
  } catch {
    return false;
  }
}

/** Which homepage this visitor sees. */
export async function homeVersion(Astro: AstroLike): Promise<'A' | 'B'> {
  if (BOT.test(Astro.request.headers.get('user-agent') || '')) return 'A';
  const v = Astro.url.searchParams.get('v');
  if (v && v in VARIANTS && v !== 'default') return 'A';
  if (Astro.cookies.get(AD_PAGE)?.value === '1') return 'B';
  if (!isPerson(Astro.request)) return 'A';
  return await assign(Astro, FLAG) ? 'B' : 'A';
}

/** Which hero /socios and /portfolio open with: A = the wanted poster, B = the five places (experiment on
 *  `socios.five_places_enabled`, all four pages, every visitor including the ones from ads: both heroes name the
 *  industry the ad named). ?h=poster|places shows one without counting anyone; test and smoke visits aren't counted. */
export const HERO_FLAG = 'socios.five_places_enabled';
export async function heroVersion(Astro: AstroLike): Promise<'poster' | 'places'> {
  const q = Astro.url.searchParams, h = q.get('h');
  if (h === 'poster' || h === 'places') return h;
  if (/smoke|test/i.test(q.get('utm_source') ?? '') || q.get('tally') || !isPerson(Astro.request)) return 'poster';
  return await assign(Astro, HERO_FLAG) ? 'places' : 'poster';
}
