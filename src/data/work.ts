// Ship logs: the products we have run end to end, told as bet → what shipped → how we know (/work and /work/<slug>).
// Rules: every fact here is checkable on the live product or its public repo. No invented metrics, no client names,
// no founder name. If a number isn't measured yet, say so. Updated when something real changes.

export type Case = {
  slug: string;
  name: string;
  kind: string;
  url: string;
  repo?: string;
  /** Share picture for this page (1200×630, site-relative). Without one it uses the studio card. */
  card?: string;
  updated: string;
  /** One sentence that answers "what is it" (used as the meta description and the first line of the page). */
  answer: string;
  problem: string;
  bet: string;
  shipped: string[];
  proof: string[];
  learned: string;
};

export const CASES: Case[] = [
  {
    slug: 'dineros',
    name: 'Dineros',
    kind: 'Data product',
    url: 'https://dineros.despachobonsai.com',
    repo: 'https://github.com/danybgoode/dineros',
    updated: '2026-12-01',
    answer: 'Dineros explains Mexico’s federal money in plain Spanish: how much the government collected, how much it spent, on what, where it differed from the approved budget and how much reaches each state, built entirely from official data.',
    problem: 'Mexico’s budget data is public, but it lives in government spreadsheets and PDFs that only specialists read. A journalist, a student or a business owner who wants to know where the money went has to become a budget analyst first.',
    bet: 'Someone who isn’t an economist should be able to answer “how much came in, how much went out and where did it differ from the plan” in under a minute, and check every figure against its source.',
    shipped: [
      'A pipeline that downloads the official files (SHCP budget transparency and timely statistics, the Federal Revenue Law in the DOF, the SAT’s article 69 and 69-B lists, CONAPO population), about 650 MB of raw data, and turns them into small JSON files.',
      'A fast static site with sections for revenue, spending, states, sources and a plain-language glossary. Every figure links to the file it came from, with the file’s date and checksum.',
      'Strict rules: figures come from the data, never from a language model; SAT data is published only as aggregates, never with personal names.',
    ],
    proof: [
      'Live at dineros.despachobonsai.com and indexed by Google, including the glossary and the state pages.',
      'The code and the pipeline are public on GitHub, so anyone can rebuild every number.',
      'Reading and errors are counted by our own first-party analytics (tally), without cookies.',
    ],
    learned: 'The hard part of a data product isn’t the chart. It is deciding which three questions a non-specialist actually asks, and refusing to show anything you can’t trace back to a source.',
  },
  {
    slug: 'miyagi-sanchez',
    name: 'Miyagi Sánchez',
    kind: 'Marketplace',
    url: 'https://miyagisanchez.com',
    repo: 'https://github.com/danybgoode/MiyagiSanchez-Product',
    updated: '2026-12-01',
    answer: 'Miyagi Sánchez is a no-commission marketplace for Mexico: anyone can open a shop in minutes by describing it in one sentence, and buyers pay sellers directly.',
    problem: 'Most small sellers in Mexico sell through WhatsApp, Instagram or in person, from a phone. They have never had an online shop, and marketplaces take a cut they can’t afford.',
    bet: 'If opening a shop takes one sentence and costs nothing, micro-merchants will publish their first listing. We track exactly that: a seller’s first listing, not sign-ups.',
    shipped: [
      'Open a shop by describing it: one sentence becomes a shop with a name, colours, a story and example products, on the seller’s phone, before they sign up.',
      'Payments straight to the seller (card, Mercado Pago, SPEI bank transfer or cash), with no commission.',
      'Offers instead of fixed prices, chat with the seller, and clear delivery terms before paying.',
      'One shop everywhere: on the marketplace, on the seller’s own domain, embedded in their website, and readable by AI shopping assistants.',
    ],
    proof: [
      'Live in production at miyagisanchez.com.',
      'More than 1,000 changes to the product since June 2026, planned and tracked in a public product repository: the roadmap, what is live and what each release taught us.',
      'Every campaign is judged on first listings, the outcome it was bought for.',
    ],
    learned: 'One day the analytics showed 80 visitors. 50 of them were our own automated test browser. We now exclude automated browsers and test traffic everywhere, and a number only gets a “vs last week” once we were actually counting last week. Before deciding what to build, check that the number is real.',
  },
  {
    slug: 'golden-frijoles',
    name: 'Golden Frijoles',
    kind: 'AI product practice',
    url: 'https://goldenfrijoles.com',
    repo: 'https://github.com/danybgoode/golden-frijoles',
    updated: '2026-12-01',
    answer: 'Golden Frijoles is the practice we run our own work on: AI agents that plan, build, review and report on product bets, with feature flags, A/B tests and an outcome report that says whether each bet paid off.',
    problem: 'AI agents made code cheap, but most teams still can’t say which of last quarter’s features moved a number. Plans live in one tool, flags in another, results in a dashboard nobody connects back to the decision.',
    bet: 'Put the plan, the switch and the proof in one place, next to the code: every piece of work starts with the number it should move, a target and a date to read it, and ends with a verdict.',
    shipped: [
      'Plan: a raw idea becomes an epic with a reason to build it, the input metric it should move, a target and a date, kept as plain Markdown in the repo.',
      'Ship: feature flags and A/B tests from a terminal or an agent, through an open-source SDK and CLI. Roll out to 10%, then everyone, and switch it off in seconds.',
      'Prove: events, funnels, a North Star with its inputs, and an outcome report per epic against the target written down before building.',
    ],
    proof: [
      'Golden Frijoles is built with Golden Frijoles: its roadmap, board and outcome report are public at goldenfrijoles.com/hub/golden-frijoles.',
      'Over 1,800 changes since July 2026, public on GitHub.',
      'The A/B test on this website’s own homepage runs on it.',
    ],
    learned: 'Writing the target down before building is the whole trick. Once it is written, “it shipped” stops being the finish line and “it worked, it didn’t, or not yet” takes its place.',
  },
  {
    slug: 'tally',
    name: 'tally',
    kind: 'Analytics and reliability',
    url: 'https://tally.goldenfrijoles.com',
    updated: '2026-12-01',
    answer: 'tally is our own first-party analytics and reliability tool: page views, Core Web Vitals, errors, uptime and campaign results for every product we run, with no cookies and no IP addresses stored.',
    problem: 'Each product had its own analytics, its own uptime checks and its own idea of a visitor. Nobody could compare products, and nobody could say whether a campaign paid for itself in the outcome it was bought for.',
    bet: 'One honest ledger for every product: the same definitions everywhere, and every campaign, paid or organic, judged by the outcome it was meant to produce.',
    shipped: [
      'A small script for every site (page views, Web Vitals, JavaScript errors) and an API for server-side numbers, stored in ClickHouse.',
      'Probes every site once a minute, with a 90-day status grid and outage history.',
      'A campaigns ledger: ad spend pulled from Meta and LinkedIn, organic pushes matched by their links, and each one’s cost per outcome against a target set before launch.',
      'Honest counting: automated browsers, cloud test browsers and test campaigns never count.',
    ],
    proof: [
      'Runs today across a dozen of our projects, including this site.',
      'Built and shipped in about a week, in late November 2026.',
    ],
    learned: 'The useful question isn’t “how many visitors”. It is “did the thing we paid for, in money or in time, produce the outcome we bought it for”. Build the ledger around that and most dashboards become unnecessary.',
  },
  {
    slug: 'panfleto',
    name: 'Panfleto',
    kind: 'News product',
    url: 'https://panfleto.com.mx',
    repo: 'https://github.com/danybgoode/editorial-panfleto',
    updated: '2026-12-08',
    answer: 'Panfleto is a daily digital newspaper for Mexico: an editorial front page built from the last 24 hours of news, the CMS its editors work in, and a reader where anyone can build their own edition from the sources they choose.',
    problem: 'Following the news in Mexico means a dozen tabs, a feed that decides for you, and ads between every paragraph. The sources are good; the experience of reading them is not.',
    bet: 'A front page that shows what several outlets agree is news, and a reader that is yours: your sources, in the order they happened, with no algorithm and no ads.',
    shipped: [
      'The newspaper: Edición Panfleto, the stories of the last 24 hours from sources the desk checks, with the ones several outlets published at the top and a line saying why each story is there.',
      'The editorial desk: a Payload CMS with roles, workspace invitations, assignment notices, draft previews and media storage, so editors publish without touching code.',
      'The reader: a hosted fork of the open-source Miniflux that sorts new feeds into sections, keeps sponsored posts out, fetches the full article, shows Hacker News comments inline and starts every account with 16 curated feeds.',
      'An MCP server that puts your feeds inside any AI assistant.',
    ],
    proof: [
      'Live at panfleto.com.mx, updated within minutes.',
      'The editorial app and the reader are both public on GitHub.',
      'The reader runs on a single small ARM server, with a nightly database backup.',
    ],
    learned: 'Cleaning up an article is a per-publisher job. Every rule that removes page furniture gets a test with a real article where the same words are genuine content, or it ends up deleting the news.',
  },
  {
    slug: 'horrorificoh',
    name: 'Horrorific-oh!',
    kind: 'Browser horror game',
    url: 'https://horrorificoh.com',
    updated: '2026-12-08',
    answer: 'Horrorific-oh! makes horror that lives on the internet: a family investment fund and its ten startups, each one a website that feels like a real product until you sign up, plus a story mode. Free in the browser, in English and Spanish.',
    problem: 'People already live inside landing pages, dashboards and checkout flows. Horror games rarely use that. They ask you to download something and enter another world, instead of turning the one you use every day.',
    bet: 'If the first ten minutes are simply a good product, the turn lands harder. Each company copies the design language of a startup category (never a real company), and then the product starts to want something.',
    shipped: [
      'Mere Capital, Fund I: a fund founded in 1897 and ten companies (insurance, dating, medical research, predictions and more), each with its own story, puzzles and endings.',
      'Hale & Heirs, a story mode played from behind the glass.',
      'One membership across every company from just a name, with email optional, and saved progress that follows you.',
      'Safety built in: press Escape twice to leave at any moment, a calm mode, and camera, microphone and notifications only on opt-in, with a full path without them.',
    ],
    proof: [
      'Live at horrorificoh.com, with the game at mere.horrorificoh.com.',
      'English and Mexican Spanish ship together, every company and every screen.',
    ],
    learned: 'Fake companies that feel real can read as phishing. So the parts open to search engines are chosen one by one, and every screen carries the game’s own membership link and a language switch.',
  },
  {
    slug: 'battle-for-la-roma',
    name: 'Battle for La Roma',
    kind: 'Strategy game',
    url: 'https://battle-for-la-roma.pages.dev/en/',
    repo: 'https://github.com/danybgoode/aomx',
    card: '/assets/work/battle-for-la-roma-card-en.jpg',
    updated: '2026-12-30',
    answer: 'Battle for La Roma is a free real-time strategy game about gentrification, set in a fictional, satirical Mexico City: gather resources, build a base, climb four ages and fight for the neighbourhood. It runs on Android, iPhone, web browsers and macOS, in English and Spanish.',
    problem: 'Classic real-time strategy has a loyal audience and almost no new games set somewhere they recognise. On a phone it is worse: small buttons, long matches and a screen full of panels. Mexico City, with its rents, its rooftops and its migrations from every state, was a map nobody had built.',
    bet: 'The depth of a classic RTS with original characters, factions and setting, built in an open-source engine and shipped to the browser first, so anyone can play from a link. If a match fits in five minutes and under two thumbs, it fits in a day.',
    shipped: [
      'Eight maps. Three are drawn from real streets: the Insurgentes roundabout, the University Stadium and Chapultepec Castle.',
      'A campaign in four acts, from a rooftop room to a rooftop bar, with a property developer as the last boss.',
      'Short matches of about five minutes, touch controls made for the phone, an Android app, and an iPhone version that installs from the browser and opens without internet.',
      'Private online rooms by code, one on one or two on two. No accounts.',
      'One fight a day that is the same for everyone, and a leaderboard where our server replays each match before it gives points.',
      'The city as a rule, not a backdrop: rent rises with each age, five o’clock rain shortens every long-range attack, and a blackout halves the damage of anyone who fights with a laptop.',
    ],
    proof: [
      'Playable now, free: in the browser, as an Android app and on macOS.',
      'The code is public on GitHub, with more than 800 changes since October 2026.',
      'More than 90 automated game tests, and a computer that plays club against club to check that no faction wins by default.',
      'The public builds send anonymous play stats since 13 December. It is too early for a number we would defend, so there isn’t one here.',
    ],
    learned: 'All the tests passed, and then two friends tried to finish a match. One order arrived late and threw a player out; another evening, the game slowed down as the street filled up. Both were fixed within a day, and neither would have shown up in a test we had thought to write. Before you add a feature, watch someone try to finish what you already have.',
  },
];
