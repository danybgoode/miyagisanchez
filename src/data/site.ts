// The whole site in two languages: every page and its twin, the header and the footer. The language switch, the logo, the
// hreflang tags and the sitemap all read this file. A new page goes in TWINS first.
// /socios and /portfolio have more pages than this (one per kind of business): they pass their own twin to Landing.
import { CASES } from './work';

export type Lang = 'en' | 'es';
export type Twin = Record<Lang, string>;

/** Are Socios Bonsai and The Bonsai Portfolio taking applications? Shows or hides the sticker in the header. */
export const OPEN_CALL = true;

export const TWINS: Twin[] = [
  { en: '/', es: '/es' },
  { en: '/fde', es: '/es/fde' },
  { en: '/work', es: '/es/trabajo' },
  { en: '/method', es: '/es/metodo' },
  ...CASES.map(c => ({ en: `/work/${c.slug}`, es: `/es/trabajo/${c.slug}` })),
  { en: '/en/businesses', es: '/negocios' },
  { en: '/en/tally', es: '/tally' },
  { en: '/privacy', es: '/es/privacidad' },
  { en: '/terms', es: '/es/terminos' },
  { en: '/cookies', es: '/es/cookies' },
  { en: '/roots', es: '/es/roots' },
  { en: '/roots-terms', es: '/es/terminos-de-roots' },
];
export const twinOf = (path: string): Twin | undefined => TWINS.find(t => t.en === path || t.es === path);
/** An English path in `lang`. Throws at build time when the page has no twin, so a link can't cross languages unnoticed. */
export const to = (lang: Lang, en: string): string => {
  const t = TWINS.find(x => x.en === en);
  if (!t) throw new Error(`No twin for ${en}: add it to TWINS in src/data/site.ts`);
  return t[lang];
};

type Link = { href: string; t: string; open?: boolean; tally?: string };

export const NAV: Record<Lang, { home: string; tag: string; call: string; menu: string; open: string; links: Link[] }> = {
  en: {
    home: '/', tag: 'Product engineering studio', call: 'Book a call', menu: 'Menu', open: 'Applications open',
    links: [{ href: '/fde', t: 'Forward deployed' }, { href: '/work', t: 'Work' }, { href: '/portfolio', t: 'The Bonsai Portfolio', open: true }],
  },
  es: {
    home: '/es', tag: 'Estudio de ingeniería de producto', call: 'Agenda una llamada', menu: 'Menú', open: 'Convocatoria abierta',
    links: [{ href: '/es/fde', t: 'Ingenieros en tu equipo' }, { href: '/negocios', t: 'Para negocios' }, { href: '/es/trabajo', t: 'Trabajo' }, { href: '/socios', t: 'Socios Bonsai', open: true }],
  },
};

export const FOOT: Record<Lang, { h: string; links: Link[] }[]> = {
  en: [
    { h: 'Studio', links: [{ href: '/', t: 'Product engineering' }, { href: '/fde', t: 'Forward deployed engineers' }, { href: '/work', t: 'Work' }, { href: '/method', t: 'How we work' }, { href: '/en/businesses', t: 'For businesses in Mexico City' }] },
    { h: 'Open call', links: [{ href: '/portfolio', t: 'The Bonsai Portfolio (USA)' }, { href: '/socios/en', t: 'Socios Bonsai (Mexico)' }, { href: '/en/tally', t: 'Get your tally', tally: 'footer' }, { href: '/en/entrar', t: 'Open my tally', tally: 'enter' }] },
  ],
  es: [
    { h: 'Estudio', links: [{ href: '/es', t: 'Ingeniería de producto' }, { href: '/es/fde', t: 'Ingenieros en tu equipo' }, { href: '/es/trabajo', t: 'Trabajo' }, { href: '/es/metodo', t: 'Así trabajamos' }, { href: '/negocios', t: 'Para negocios en CDMX' }] },
    { h: 'Convocatoria', links: [{ href: '/socios', t: 'Socios Bonsai (México)' }, { href: '/portfolio/es', t: 'The Bonsai Portfolio (EE. UU.)' }, { href: '/tally', t: 'Saca tu tally', tally: 'footer' }, { href: '/entrar', t: 'Entrar a mi tally', tally: 'enter' }] },
  ],
};
export const LEGAL: Record<Lang, Link[]> = {
  en: [{ href: '/privacy', t: 'Privacy' }, { href: '/terms', t: 'Terms' }, { href: '/cookies', t: 'Cookies' }],
  es: [{ href: '/es/privacidad', t: 'Privacidad' }, { href: '/es/terminos', t: 'Términos' }, { href: '/es/cookies', t: 'Cookies' }],
};
