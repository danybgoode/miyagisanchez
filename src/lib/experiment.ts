// The site's A/B tests (Golden Frijoles project `despachobonsai`), rendered on the server so nobody sees a flicker.
//   /     studio.own_products_enabled   off = "get the business", on = "we run our own products"   metric studio_engaged
//   /fde  fde.start_today_enabled       off = "in your standup", on = "we start today" (each with its picture)   metric fde_engaged
// "Engaged" = clicked the hero's button or reached section 02 (src/components/PageScript.astro). Contacts are the guardrail:
// there are too few of them to decide a test.
//   /socios, /portfolio   socios.five_places_enabled   the wanted poster against the five places   (heroVersion, below) Until a test is started its flag is off, and everyone gets the first version.
// Kept deliberately small: one flag read, one exposure event, one first-party visitor cookie. No keys reach the browser;
// the browser reports through /api/e, which forwards to Golden Frijoles.
//
// Who is NOT counted (they get a fixed version and no exposure):
// - ad visitors (/fde?v=a2…): they keep the ad's own headline
// - previews (?h=…), and test or smoke visits (utm_source)
// - bots and uptime checks, matched by user agent, and anything that is not a browser navigation (no `Sec-Fetch-Mode:
//   navigate`): tally's own uptime probes slipped past the user-agent list once and were almost every exposure.
import { env } from 'cloudflare:workers';
import { createFlagProvider, createGrowthEngineClient, experimentForResolution, type FlagProvider } from '@golden-frijoles/sdk';
import { FDE } from '../data/offer';

export const VID = 'db_vid';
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

const isTest = (q: URLSearchParams) => /smoke|test/i.test(q.get('utm_source') ?? '');

/** The homepage's hero. ?h=business|products shows one without counting anyone. */
export const HOME_FLAG = 'studio.own_products_enabled';
export async function homeHero(Astro: AstroLike): Promise<'business' | 'products'> {
  const q = Astro.url.searchParams, h = q.get('h');
  if (h === 'business' || h === 'products') return h;
  if (isTest(q) || !isPerson(Astro.request)) return 'business';
  return await assign(Astro, HOME_FLAG) ? 'products' : 'business';
}

/** The /fde hero. ?h=standup|today shows one without counting anyone. */
export const FDE_FLAG = 'fde.start_today_enabled';
export async function fdeHero(Astro: AstroLike): Promise<'standup' | 'today'> {
  const q = Astro.url.searchParams, h = q.get('h');
  if (h === 'standup' || h === 'today') return h;
  if (Object.hasOwn(FDE.ads, q.get('v') ?? '') || isTest(q) || !isPerson(Astro.request)) return 'standup';
  return await assign(Astro, FDE_FLAG) ? 'today' : 'standup';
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
