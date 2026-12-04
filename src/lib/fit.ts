// The fit check: a deterministic score, 0–100, for the review page and the new-application alert. No model: every point
// comes from an answer we already store, and every line says why, so Daniel can disagree with it at a glance.
// It mirrors "Es para ti si" on the offer (src/data/apply.ts): already selling, run by the owner, in the program's
// country, and willing to share numbers. It never decides: Daniel reads every application (src/pages/r/[id].astro).

export type FitInput = {
  program: string; sector: string | null; years: string | null; revenue: string | null; country: string | null;
  email: string | null; phone: string | null; website: string | null; instagram: string | null; business: string | null;
  tally_status: string | null; keeper: string | null; form_secs: number | null; status?: string | null; pains?: string | null;
};
export type FitLine = { k: string; pts: number; max: number; why: [string, string] };   // why: [es, en]
export type Fit = { score: number; band: 'strong' | 'review' | 'weak'; lines: FitLine[]; flags: [string, string][] };

export const BAND: Record<Fit['band'], [string, string]> = { strong: ['Fuerte', 'Strong'], review: ['Revisar', 'Review'], weak: ['Débil', 'Weak'] };
const JUNK = /^(test|prueba|asdf|qwer|xxx+|aaa+|n\/?a|none|ninguno)$/i;

export function fit(a: FitInput): Fit {
  const lines: FitLine[] = [], flags: [string, string][] = [];
  const size = (a.revenue ?? '').split('-')[1] ?? '', stage = a.years ?? '', sector = a.sector ?? '';
  const home = a.program === 'portfolio-us' ? 'US' : 'MX';

  // 1. Already selling (the offer's first condition). Software may be live without revenue.
  const selling = sector === 'tech'
    ? ({ live: 5, first: 18, rep: 25, scale: 25 } as Record<string, number>)[stage] ?? 0
    : size && size !== 'none' ? (size === 'a' ? 15 : 25) : 0;
  lines.push({ k: 'selling', pts: selling, max: 25, why: selling >= 25 ? ['Ya vende', 'Already selling'] : selling > 0 ? ['Vende poco todavía', 'Selling a little so far'] : ['Todavía no vende', 'Not selling yet'] });

  // 2. Size: the system we build has to pay for itself inside the business.
  const sz = ({ a: 5, b: 10, c: 15, d: 15 } as Record<string, number>)[size] ?? 0;
  lines.push({ k: 'size', pts: sz, max: 15, why: sz >= 15 ? ['Tamaño de sobra', 'Plenty of size'] : sz >= 10 ? ['Tamaño suficiente', 'Enough size'] : ['Pequeño para lo que ponemos', 'Small for what we put in'] });

  // 3. Stage: years open, the team size for agencies (they apply with 3+ people), the stage for software.
  const st = sector === 'agency' ? ({ solo: 0, t2: 5, 't3-10': 15, 't11-30': 15, t31: 12 } as Record<string, number>)[stage] ?? 0
    : sector === 'tech' ? ({ live: 3, first: 8, rep: 15, scale: 12 } as Record<string, number>)[stage] ?? 0
    : ({ lt1: 4, '1-3': 12, '3-10': 15, '10+': 12 } as Record<string, number>)[stage] ?? 0;
  lines.push({ k: 'stage', pts: st, max: 15, why: st >= 12 ? ['Etapa buena', 'Good stage'] : st > 0 ? ['Muy temprano', 'Very early'] : ['Etapa fuera de lo que buscamos', 'Outside the stage we look for'] });
  if (sector === 'agency' && (stage === 'solo' || stage === 't2')) flags.push(['Agencia de menos de 3 personas (pedimos 3+)', 'Agency under 3 people (we ask for 3+)']);

  // 4. In the program's country (from the connection, not from the form).
  const inCountry = (a.country ?? '').toUpperCase() === home;
  lines.push({ k: 'country', pts: inCountry ? 15 : a.country ? 0 : 8, max: 15, why: inCountry ? ['En el país del programa', 'In the program’s country'] : a.country ? [`Aplicó desde ${a.country}`, `Applied from ${a.country}`] : ['País desconocido', 'Country unknown'] });

  // 5. We can reach them by email (the channel we use) and, as a backup, WhatsApp.
  const mailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(a.email ?? ''), phoneOk = (a.phone ?? '').replace(/\D/g, '').length >= 8;
  lines.push({ k: 'contact', pts: (mailOk ? 6 : 0) + (phoneOk ? 4 : 0), max: 10, why: mailOk && phoneOk ? ['Correo y WhatsApp', 'Email and WhatsApp'] : mailOk ? ['Solo correo', 'Email only'] : ['Sin correo', 'No email'] });

  // 6. Real and engaged: something to find (site or Instagram) and whether they built their tally.
  const web = a.website || a.instagram ? 5 : 0, tally = a.tally_status === 'created' ? 5 : 0;
  lines.push({ k: 'real', pts: web + tally, max: 10, why: [[web ? 'Tiene sitio o Instagram' : 'Sin sitio ni Instagram', tally ? 'creó su tally' : 'no ha creado su tally'].join(' · '),
    [web ? 'Has a website or Instagram' : 'No website or Instagram', tally ? 'created their tally' : 'no tally yet'].join(' · ')] });

  // 7. Room for what we build: books on paper or in their head is where a system changes the most.
  const room = ({ libreta: 10, cabeza: 10, excel: 8, conta: 6, software: 3 } as Record<string, number>)[a.keeper ?? ''] ?? 5;
  lines.push({ k: 'room', pts: room, max: 10, why: room >= 10 ? ['Lleva las cuentas a mano: mucho por ganar', 'Books by hand: much to gain'] : room >= 6 ? ['Algo de sistema ya', 'Some system already'] : ['Ya tiene sistema', 'Already has software'] });

  let score = lines.reduce((n, l) => n + l.pts, 0);
  // Deductions: things that make an application look not serious. Shown, never hidden.
  if ((a.form_secs ?? 999) < 45) { score -= 15; flags.push(['Llenó el formulario en menos de 45 segundos', 'Filled the form in under 45 seconds']); }
  const biz = (a.business ?? '').trim();
  if (biz.length < 3 || JUNK.test(biz)) { score -= 30; flags.push(['El nombre del negocio no parece real', 'The business name doesn’t look real']); }
  if (!a.pains) flags.push(['No dijo qué le estorba', 'Didn’t say what’s in the way']);
  if (a.status === 'test') { score = 0; flags.push(['Prueba (utm smoke/test)', 'Test (utm smoke/test)']); }
  score = Math.max(0, Math.min(100, score));
  return { score, band: score >= 70 ? 'strong' : score >= 50 ? 'review' : 'weak', lines, flags };
}
