// Single source of truth for what Despacho Bonsai sells. The homepage, /fde, the JSON-LD and /llms.txt all read this file,
// so they can't drift apart.
// Positioning (2026-12-03): the homepage is a product engineering studio; /fde sells forward deployed product engineers on
// demand. Inside a client we join, we don't run the show: their rituals, their review, their lead sets the priorities.
// So never "we decide", "bets" or "behind a switch". One action: book a call; WhatsApp and email stay as quiet alternatives.
// No public prices, no founder name.

export const ORG = {
  name: 'Despacho Bonsai',
  /** The person behind the trade name, written as on official documents. Meta's business verification looks for it on the site. */
  legalName: 'VASQUEZ PAREDES DANIEL',
  url: 'https://despachobonsai.com',
  descriptor: 'product engineering studio',
  tagline: 'Product engineering studio',
  oneLiner: 'A product engineering studio in Mexico City. Senior engineers who join your team, learn how the work actually gets done, and ship it with AI.',
  email: 'hola@despachobonsai.com',
  location: 'Mexico City, Mexico',
  serves: 'US and English-speaking startups and product teams',
  hours: '9am–6pm US Central, Monday to Friday',
  whatsapp: '525572953673',
  booking: 'https://cal.com/despachobonsai/bonsaidiscovery',
} as const;

/** Official profiles. Used for JSON-LD sameAs (ties the brand together for search engines) and the footer. */
export const SOCIAL = [
  { name: 'LinkedIn', url: 'https://www.linkedin.com/company/despacho-bonsai' },
  { name: 'Instagram', url: 'https://www.instagram.com/despachobonsai' },
  { name: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61572082478661' },
] as const;

export const waLink = (text: string) => `https://wa.me/${ORG.whatsapp}?text=${encodeURIComponent(text)}`;

/** A headline and the part of it that gets sprayed. `spray` must appear verbatim in h1. */
export type Hero = { h1: string; spray: string; sub: string };

/** Where our people have built products before: names only, set in type (no logos). From the founder's public CV;
 *  add the engineers' companies as they join. */
/** Where our people built before the studio, told as one sentence (homepage section 04 and /work). [x] = a company or
 *  city, set in black; {x} = the sprayed close. Facts: the founder's public CV; never name the person. Spanish: BUILT_ES. */
export const BUILT = 'Before the studio, our people built the global rewards platform at [AB InBev], a reviews system used across [Falabella]’s e-commerce, bitcoin remittances at [Telmex] back in 2012, and ran product teams in [New York] and [Mexico City]. {Now we build our own.}';

/** The seven products we run. Facts and ship logs: src/data/work.ts. The homepage pastes them up in this order, the
 *  `big` ones first and larger. `proof` = [the highlighted figure, the rest of the line]; every one is checkable. */
export const WORK = [
  { slug: 'miyagi-sanchez', name: 'Miyagi Sánchez', kind: 'Marketplace', p: 'Describe what you sell, get a shop. No commission.', proof: ['1,000+', 'changes shipped since June 2026'], url: 'https://miyagisanchez.com', big: true },
  { slug: 'golden-frijoles', name: 'Golden Frijoles', kind: 'AI product practice', p: 'Plan with agents, ship, and see whether it worked.', proof: ['1,800+', 'changes since July 2026, public on GitHub'], url: 'https://goldenfrijoles.com', big: true },
  { slug: 'panfleto', name: 'Panfleto', kind: 'News product', p: 'A daily newspaper for Mexico: the desk, its CMS, and a reader that builds your own edition.', proof: ['24 h', 'of news from sources the desk checks, ranked by how many outlets ran it'], url: 'https://panfleto.com.mx', big: true },
  { slug: 'dineros', name: 'Dineros', kind: 'Data product', p: 'Mexico’s public spending in plain Spanish, built from official data.', proof: ['Every figure', 'links to the file it came from'], url: 'https://dineros.despachobonsai.com', big: false },
  { slug: 'tally', name: 'tally', kind: 'Analytics and reliability', p: 'Our own analytics and uptime, with no cookies.', proof: ['A dozen', 'of our projects run on it'], url: 'https://tally.goldenfrijoles.com', big: false },
  { slug: 'horrorificoh', name: 'Horrorific-oh!', kind: 'Browser horror game', p: 'Horror that lives on the internet: startup sites that seem real, until you sign up.', proof: ['10', 'made-up companies and a story mode, in English and Spanish'], url: 'https://horrorificoh.com', big: false },
  { slug: 'battle-for-la-roma', name: 'Battle for La Roma', kind: 'Strategy game', p: 'Real-time strategy in a satirical Mexico City. The rent goes up on its own.', proof: ['5', 'maps, 3 campaign chapters and private online rooms'], url: 'https://battle-for-la-roma.pages.dev', big: false },
] as const;

/** What clients ask for now. The homepage shows it as four pictures, /fde as a table. */
export const SHIFT = {
  was: '“Senior backend” developer',
  now: [
    { icon: 'sit', h: 'Sit down with the business' },
    { icon: 'process', h: 'Understand the process' },
    { icon: 'agent', h: 'Solve it with AI' },
    { icon: 'week', h: 'That same week' },
  ],
  text: 'More and more clients aren’t asking us for a “senior backend” developer. They’re asking for someone who can sit down with the business, understand the process, and solve it with AI that same week. They call it a forward deployed engineer.',
  table: [
    ['The title', '“Senior backend” developer', 'Someone who gets the business'],
    ['Starts with', 'A ticket', 'Sitting down with the business'],
    ['Knows', 'The stack', 'The stack and the process'],
    ['Solves it', 'By hand, next sprint', 'With AI, that same week'],
    ['Called', 'Developer', 'Forward deployed engineer'],
  ],
} as const;

/** How we work inside a client's team. The homepage shows the ones marked `home`, /fde shows all seven.
 *  `who` = the people each one touches, lit up on the team map. */
export const INSIDE = [
  { h: 'Your rituals, not ours', p: 'Your standup, your planning, your tracker. We join the process you have.', who: ['lead', 'rituals'], home: true },
  { h: 'Shadow before you ship', p: 'Time with the people who do the work comes before the first line of code.', who: ['support', 'users'], home: false },
  { h: 'Talk to everyone', p: 'Devs, design, support, sales, users. The best tool is a question asked to the right person.', who: ['lead', 'devs', 'design', 'support', 'users'], home: false },
  { h: 'Small changes, your review', p: 'Small pull requests, through your code review and your CI.', who: ['devs'], home: true },
  { h: 'Your lead sets the priorities', p: 'We bring options, trade-offs and the numbers. Your team says what goes first.', who: ['lead'], home: true },
  { h: 'Measure it together', p: 'Agree on what “better” means before it ships. Look at it together after.', who: ['lead', 'design', 'users'], home: false },
  { h: 'Write it down, hand it over', p: 'What we build, your team can run without us.', who: ['lead', 'devs', 'rituals'], home: true },
] as const;

const HOURS_A = 'Mexico City, which is on US Central time all year. We work 9am–6pm Central, Monday to Friday, so your standup is our standup.';
const REPLACE_A = 'No. We work next to them: their conventions, their code review, their release process. No engineers yet? We’ll be the first, and write it all down for the ones you hire.';

export const STUDIO = {
  eyebrow: 'Product engineering studio · Mexico City',
  wa: 'Hi Despacho Bonsai, I’d like to talk about product engineering for my team.',
  /** Homepage A/B (src/lib/experiment.ts): understanding the business against running our own products. */
  heroes: {
    business: { h1: 'Product engineers who get the business.', spray: 'get the business.', sub: 'A product engineering studio in Mexico City. Senior engineers who join your team, learn how the work actually gets done, and ship it with AI.' },
    products: { h1: 'We run our own products. Then we help build yours.', spray: 'help build yours.', sub: 'A product engineering studio with seven live products of its own. Our engineers join your team with the same habits: talk to users, ship small, check it worked.' },
  } satisfies Record<string, Hero>,
  ways: [
    { art: 'team', h: 'Forward deployed, on demand', p: 'A senior product engineer in your team, by the month. Your standup, your repo, your review.', href: '/fde', cta: 'How it works' },
    { art: 'build', h: 'Build it with us', p: 'One product or one feature, from the first call to live. A fixed price per milestone, agreed before we start.' },
    { art: 'ops', h: 'AI in your operations', p: 'We find the process eating your team’s week, and automate it with the people who run it.' },
  ],
  faq: [
    { q: 'Who will I work with?', a: 'A senior product engineer who joins your team: your standup, your repo, your tracker. The person on the first call is the person who shows up.' },
    { q: 'How is this different from hiring, or an agency?', a: 'A hire takes months to find. An agency works from outside, on what you hand over. We work inside your team, with your people, from the first week.' },
    { q: 'Do you replace our engineers?', a: REPLACE_A },
    { q: 'Couldn’t we just ask the AI?', a: 'For the code, often, yes. It wasn’t in the room when support explained why the refund takes nine steps. We were.' },
    { q: 'How do you price?', a: 'A fixed price per milestone, or a monthly price for an engineer in your team. Agreed on the call, before we start.' },
    { q: 'Where are you, and do you work US hours?', a: HOURS_A },
  ],
} as const;

/* ---------- /fde: forward deployed product engineers, on demand ---------- */

export const FDE = {
  eyebrow: 'Forward deployed product engineers · on demand',
  wa: 'Hi Despacho Bonsai, we’re looking for a forward deployed engineer. Can we talk?',
  sub: 'Senior product engineers who join your team: your standup, your repo, your customers. They learn how the work really gets done, then solve it with AI. By the month.',
  /** /fde A/B (src/lib/experiment.ts). Each headline comes with its own picture, so the test compares the pair. */
  heroes: {
    standup: { h1: 'In your standup this week.', spray: 'this week.', art: 'job' },
    today: { h1: 'Hiring? We start today.', spray: 'We start today.', art: 'chat' },
  },
  /** LinkedIn ads: /fde?v=<id> (and the old /product-engineering?v=<id>) keeps the ad's own headline. Not part of the A/B. */
  ads: {
    a2: { h1: 'Code is cheap. Judgment isn’t.', spray: 'Judgment', sub: 'Product engineers who learn your business first, then ship.' },
    a3: { h1: 'Keep shipping while you hire.', spray: 'while you hire.', sub: 'Forward deployed product engineers who join your team: your standup, your repo, your review.' },
    f1: { h1: 'Your product engineering team, on demand.', spray: 'on demand.', sub: 'Sit with the business. Learn the process. Ship it with your team.' },
    p2: { h1: 'Have a product engineer shipping today.', spray: 'today.', sub: 'Forward deployed product engineers who join your team: your standup, your repo, your review.' },
  } as Record<string, Hero>,
  what: 'A forward deployed engineer works inside the customer’s team, not behind a ticket queue. They sit down with the business, learn the process as it really runs, and solve it, often with AI, that same week.',
  versus: [
    { art: 'hire', h: 'Hiring', p: ['Starts in two to three months', 'Inside your team, eventually', 'Recruiting, offers, notice periods'] },
    { art: 'agency', h: 'Agency', p: ['Starts in weeks', 'Outside your team, on what you hand over', 'What they learned leaves with them'] },
    { art: 'fde', h: 'Forward deployed', p: ['Starts in days', 'Inside your team: your standup, repo and review', 'Written down and handed over'] },
  ],
  week: [
    { d: 'Mon', h: 'Plug in', team: 'Your standup. Time with your lead: what’s on fire, and who to ask.', biz: '', code: 'Accounts, the repo running, your deploy pipeline read end to end.' },
    { d: 'Tue', h: 'Shadow', team: 'Coffee with each dev: how they work, what they’d fix.', biz: 'Next to support, ops or sales while they do the real work.', code: 'Reading the code behind what we just watched.' },
    { d: 'Wed', h: 'Map', team: 'Two or three problems, with options and trade-offs. Your lead picks.', biz: 'The process drawn as it runs, not as the wiki says.', code: 'Pairing with one of your devs on that part of the code.' },
    { d: 'Thu', h: 'First change', team: 'Your devs review it like any other pull request.', biz: 'A check with the person who had the problem.', code: 'One small pull request, through your review and CI.' },
    { d: 'Fri', h: 'Show it', team: 'A demo at your ritual. Next week, ranked with your lead.', biz: 'The person who had the problem uses it for real.', code: 'Live, through your release process. Notes written down.' },
  ],
  engagements: [
    { h: 'On demand', tag: 'By the month', p: 'One senior product engineer in your team, for as long as it helps.' },
    { h: 'Sprint', tag: 'Two to four weeks', p: 'One problem, start to finish, at a fixed price.' },
    { h: 'Add one', tag: 'Once it works', p: 'A second engineer, when the first has shown you it’s worth it.' },
  ],
  offer: { tag: 'December', h: 'Two founding-team spots.', p: 'Your first problem, solved free, in exchange for the case study.', cta: 'Claim a spot' },
  faq: [
    { q: 'Is this staff augmentation?', a: 'Close. Staff augmentation sends hands for your tickets. We send someone who asks why the ticket exists, then closes it anyway, through your review.' },
    { q: 'How fast can you start?', a: 'Usually the same week. If we can’t, we say so on the call.' },
    { q: 'Who will show up?', a: 'A senior product engineer. The person on the first call is the person in your standup.' },
    { q: 'Do you replace our engineers?', a: REPLACE_A },
    { q: 'Who owns the code?', a: 'You do. We work in your repo, your tools and your accounts from the first day, so there is nothing to hand back.' },
    { q: 'How do you price?', a: 'A monthly price for an engineer in your team, or a fixed price for a sprint. The price and the terms are agreed before we start.' },
    { q: 'Where are you, and do you work US hours?', a: HOURS_A },
  ],
} as const;

/* ---------- /negocios: Spanish page for Mexico City owner-operators (Meta campaign, 2026-11) ---------- */

export const NEGOCIOS = {
  wa: 'Hola, quiero saber qué puedo automatizar en mi negocio.',
  verticals: [
    { h: 'Clínicas estéticas y spas médicos', pain: 'Te escriben a medianoche preguntando precios, y para cuando contestas ya agendaron en otro lado.', first: 'Un agente que responde, agenda, cobra el anticipo, manda el recordatorio un día antes y le recuerda a cada paciente su retoque a los tres meses.' },
    { h: 'Consultorios: dermatología, cirugía plástica', pain: 'Entre la valoración y la cirugía pasan semanas, y las valoraciones sin seguimiento se enfrían.', first: 'Seguimiento automático de cada valoración, indicaciones pre y post consulta, y respuestas en español o inglés.' },
    { h: 'Estudios de entrenamiento', pain: 'Enero llena las clases. Para marzo, la mitad de los nuevos ya no viene.', first: 'Seguimiento por WhatsApp de la primera clase a la quinta, y un aviso cuando alguien deja de venir para que lo recuperes a tiempo.' },
    { h: 'Despachos contables', pain: 'Cada mes persigues a decenas de clientes por facturas y estados de cuenta antes del 17.', first: 'Recordatorios mensuales, documentos que llegan por WhatsApp a una carpeta por cliente, y una lista de quién falta.' },
  ],
  steps: [
    { n: '01', h: 'Te escuchamos', p: 'Veinte minutos por llamada, o vamos a verte. Nos cuentas cómo opera tu negocio y qué te quita el día.' },
    { n: '02', h: 'Elegimos qué automatizar', p: 'Una o dos cosas que de verdad te devuelven tiempo. No un sistema nuevo.' },
    { n: '03', h: 'Lo dejamos funcionando', p: 'Conectado a tu WhatsApp y a tu agenda, en días, no meses. Una persona revisa todo antes de soltarlo.' },
    { n: '04', h: 'Te enseñamos a usarlo', p: 'Tú y tu equipo saben cómo funciona y cómo apagarlo. Todo queda en tus cuentas.' },
  ],
  faq: [
    { q: '¿Es un chatbot?', a: 'No solo. Un bot responde chats. Lo que dejamos funcionando agenda, cobra y da seguimiento por ti, conectado a tu WhatsApp y a tu agenda, y te pasa la conversación cuando hace falta una persona.' },
    { q: '¿Tengo que cambiar de sistema?', a: 'No. Trabajamos con lo que ya usas: tu WhatsApp, tu agenda, tu hoja de cálculo o tu software. Si algo no conviene automatizar, te lo decimos.' },
    { q: '¿Cuánto cuesta?', a: 'Para los primeros 5 negocios en CDMX, la primera automatización va por nuestra cuenta, a cambio de contar tu caso. Después, un precio fijo que acordamos contigo antes de empezar.' },
    { q: '¿Y los datos de mis clientes o pacientes?', a: 'Se quedan en tus cuentas. No los vendemos ni los compartimos, y te explicamos qué datos toca cada automatización antes de encenderla.' },
    { q: '¿Dónde están?', a: 'En la Ciudad de México. Podemos platicar por llamada o ir a verte.' },
  ],
} as const;
