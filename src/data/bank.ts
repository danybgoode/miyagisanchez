// One question bank for the applications on /socios and /portfolio. The industry is asked first (in the hero) and picks the
// rest: the subtypes, the stage question, what can be in the way. Three of these answers also shape the finance module in
// tally (size, who keeps the books, what they'd like to know), so a key never changes meaning once it has been stored.
// Every option is [key, es, en]; every other label is [es, en]. tally maps sector keys in api/tenants.py (GIRO).

export type Pair = readonly [string, string];
export type Opt3 = readonly [string, string, string];
export type Sector = { k: string; icon: string; noun: Pair; l: Pair; sub: readonly Opt3[]; stage?: readonly Opt3[]; stageQ?: Pair; know?: readonly Opt3[]; pains: readonly Opt3[] };

export const SECTORS: readonly Sector[] = [
  { k: 'food', icon: 'bowl', noun: ['restaurante','restaurant'], l: ['Comida y bebida', 'Food and drink'],
    sub: [['taqueria', 'Taquería', 'Taquería'], ['restaurante', 'Restaurante o fonda', 'Restaurant'], ['tortilleria', 'Tortillería o panadería', 'Bakery or tortilla shop'], ['cafe', 'Café o bar', 'Café or bar'], ['cocina', 'Cocina para delivery', 'Delivery kitchen']],
    pains: [['tomar-pedidos', 'Tomar pedidos', 'Taking orders'], ['comisiones-de-delivery', 'Comisiones de delivery', 'Delivery-app fees'], ['merma-e-inventario', 'Merma e inventario', 'Waste and stock'], ['cuadrar-la-caja', 'Cuadrar la caja', 'Closing the till'], ['turnos-y-equipo', 'Turnos y equipo', 'Shifts and staff'], ['que-regresen', 'Que regresen', 'Getting people back']] },
  { k: 'health', icon: 'clinic', noun: ['clínica','clinic'], l: ['Salud y belleza', 'Health and beauty'],
    sub: [['clinica', 'Clínica o consultorio', 'Clinic or practice'], ['dental', 'Dental', 'Dental'], ['estetica', 'Estética o barbería', 'Salon or barber'], ['spa', 'Spa o med spa', 'Spa or med spa'], ['gym', 'Gimnasio o estudio', 'Gym or studio']],
    pains: [['agendar-citas', 'Agendar citas', 'Scheduling'], ['faltas-sin-avisar', 'Faltas sin avisar', 'No-shows'], ['que-regresen', 'Que regresen', 'Repeat visits'], ['contestar-mensajes', 'Contestar mensajes', 'Answering messages'], ['cobrar-anticipos', 'Cobrar anticipos', 'Taking deposits'], ['paquetes-y-membresias', 'Paquetes y membresías', 'Packages and memberships']] },
  { k: 'retail', icon: 'bag', noun: ['tienda','shop'], l: ['Tienda o e-commerce', 'Shop or e-commerce'],
    sub: [['fisica', 'Tienda física', 'Physical store'], ['online', 'Tienda en línea', 'Online store'], ['ambas', 'Las dos', 'Both'], ['marca', 'Marca propia', 'Own brand']],
    pains: [['inventario', 'Inventario', 'Inventory'], ['vender-en-linea', 'Vender en línea', 'Selling online'], ['costo-de-los-anuncios', 'Costo de los anuncios', 'Cost of ads'], ['envios-y-devoluciones', 'Envíos y devoluciones', 'Shipping and returns'], ['precios-y-margen', 'Precios y margen', 'Pricing and margin'], ['varias-sucursales', 'Varias sucursales', 'Several locations']] },
  { k: 'service', icon: 'wrench', noun: ['instalador','contractor'], l: ['Servicios e instalación', 'Home and field services'],
    sub: [['clima', 'Clima, plomería, eléctrico', 'HVAC, plumbing, electrical'], ['persianas', 'Persianas, cancelería, acabados', 'Blinds, windows, finishes'], ['taller', 'Taller mecánico', 'Auto shop'], ['limpieza', 'Limpieza o mantenimiento', 'Cleaning or maintenance'], ['obra', 'Construcción o remodelación', 'Construction or remodeling']],
    pains: [['cotizar-rapido', 'Cotizar rápido', 'Quoting fast'], ['prospectos-que-no-contes', 'Prospectos que no contestan', 'Leads that go quiet'], ['agenda-de-trabajos', 'Agenda de trabajos', 'Scheduling jobs'], ['anticipos-y-cobranza', 'Anticipos y cobranza', 'Deposits and getting paid'], ['saber-si-el-trabajo-dejo', 'Saber si el trabajo dejó', 'Knowing if a job made money'], ['cuadrillas', 'Cuadrillas', 'Crews']] },
  { k: 'dist', icon: 'box', noun: ['distribuidor','distributor'], l: ['Distribución o fábrica', 'Distribution or factory'],
    sub: [['mayoreo', 'Mayoreo', 'Wholesale'], ['ruta', 'Reparto en ruta', 'Route delivery'], ['fabrica', 'Fábrica o maquila', 'Manufacturing'], ['importador', 'Importación', 'Importing']],
    pains: [['pedidos-por-whatsapp', 'Pedidos por WhatsApp', 'Orders by text'], ['cobranza', 'Cobranza', 'Collections'], ['inventario', 'Inventario', 'Inventory'], ['rutas', 'Rutas', 'Routes'], ['precios-por-cliente', 'Precios por cliente', 'Prices per customer'], ['capturar-todo-dos-veces', 'Capturar todo dos veces', 'Typing everything twice']] },
  { k: 'tech', icon: 'rocket', noun: ['startup','startup'], l: ['Software y tecnología', 'Software and tech'],
    sub: [['saas', 'SaaS', 'SaaS'], ['app', 'App de consumo', 'Consumer app'], ['market', 'Marketplace', 'Marketplace'], ['ia', 'Producto de IA', 'AI product'], ['hard', 'Hardware', 'Hardware']],
    stage: [['live', 'En vivo, sin cobrar', 'Live, not charging'], ['first', 'Primeros clientes', 'First paying customers'], ['rep', 'Vende cada mes', 'Selling every month'], ['scale', 'Creciendo con equipo', 'Scaling with a team']],
    pains: [['publicar-mas-rapido', 'Publicar más rápido', 'Shipping faster'], ['decidir-que-construir', 'Decidir qué construir', 'Deciding what to build'], ['prueban-y-no-se-quedan', 'Prueban y no se quedan', 'They sign up and leave'], ['cobrar-y-suscripciones', 'Cobrar y suscripciones', 'Billing and subscriptions'], ['no-se-que-usan', 'No sé qué usan', 'I can’t see what they use'], ['calidad-y-caidas', 'Calidad y caídas', 'Bugs and outages']] },
  { k: 'pro', icon: 'case', noun: ['despacho','firm'], l: ['Servicios profesionales', 'Professional services'],
    sub: [['conta', 'Contadores o abogados', 'Accounting or legal'], ['arq', 'Arquitectura o diseño', 'Architecture or design'], ['escuela', 'Escuela o cursos', 'School or courses'], ['inmob', 'Inmobiliaria', 'Real estate']],
    pains: [['conseguir-clientes', 'Conseguir clientes', 'Finding clients'], ['perseguir-documentos', 'Perseguir documentos', 'Chasing documents'], ['propuestas', 'Propuestas', 'Proposals'], ['cobrar-a-tiempo', 'Cobrar a tiempo', 'Getting paid on time'], ['horas-sin-facturar', 'Horas sin facturar', 'Unbilled hours'], ['todo-pasa-por-mi', 'Todo pasa por mí', 'Everything goes through me']] },
  { k: 'agency', icon: 'horn', noun: ['agencia','agency'], l: ['Agencia de marketing, software o SEO', 'Marketing, software or SEO agency'],
    sub: [['marketing', 'Marketing y redes', 'Marketing and social'], ['software', 'Software y web', 'Software and web'], ['seo', 'SEO y contenido', 'SEO and content'], ['ads', 'Publicidad pagada', 'Paid ads'], ['diseno', 'Diseño y marca', 'Design and branding']],
    stageQ: ['¿Cuántas personas son?', 'How many of you are there?'], stage: [['solo', 'Solo yo', 'Just me'], ['t2', '2', '2'], ['t3-10', '3 a 10', '3–10'], ['t11-30', '11 a 30', '11–30'], ['t31', 'Más de 30', 'Over 30']],
    know: [['profit', '¿Qué cliente me deja?', 'Which clients make money?'], ['price', '¿Subo mis igualas?', 'Do I raise retainers?'], ['hire', '¿Puedo contratar?', 'Can I hire?'], ['cash', '¿Me alcanza para la nómina?', 'Can I make payroll?'], ['owed', '¿Quién me debe?', 'Who owes me?']],
    pains: [['nuestro-software', 'Nuestro propio software, siempre en pausa', 'Our own software, always on hold'], ['horas-sin-facturar', 'Horas y cambios que no cobro', 'Hours and revisions I don’t bill'], ['todo-pasa-por-mi', 'Todo pasa por mí', 'Everything goes through me'], ['parecernos', 'Parecernos a las demás', 'Looking like every other agency'], ['aprobaciones', 'Aprobaciones y accesos', 'Chasing approvals and logins'], ['propuestas', 'Cotizar y dar precio', 'Quoting and pricing']] },
  { k: 'other', icon: 'plus', noun: ['negocio','business'], l: ['Otro', 'Something else'],
    sub: [],
    pains: [['tomar-pedidos', 'Tomar pedidos', 'Taking orders'], ['cobrar', 'Cobrar', 'Getting paid'], ['inventario', 'Inventario', 'Inventory'], ['mi-equipo', 'Mi equipo', 'My team'], ['conseguir-clientes', 'Conseguir clientes', 'Finding customers'], ['saber-como-voy', 'Saber cómo voy', 'Knowing where I stand']] },
];
export const STAGE: readonly Opt3[] = [['lt1', 'Menos de 1 año', 'Under 1 year'], ['1-3', '1 a 3 años', '1–3 years'], ['3-10', '3 a 10 años', '3–10 years'], ['10+', 'Más de 10', '10+ years']];
/** Monthly, in the market's currency. `none` is only offered to software. */
export const SIZE: Record<'mx' | 'us', readonly Opt3[]> = { mx: [['a', 'Hasta $100 mil', 'Up to $100k'], ['b', '$100–500 mil', '$100–500k'], ['c', '$500 mil–2 M', '$500k–2M'], ['d', 'Más de $2 M', 'Over $2M']], us: [['a', 'Hasta $20 mil', 'Up to $20k'], ['b', '$20–80 mil', '$20–80k'], ['c', '$80–400 mil', '$80–400k'], ['d', 'Más de $400 mil', 'Over $400k']] };
export const SIZE_NONE: Opt3 = ['none', 'Todavía nada', 'Nothing yet'];
export const KEEPER: readonly Opt3[] = [['software', 'Un sistema', 'Software'], ['excel', 'Excel o Sheets', 'A spreadsheet'], ['conta', 'Mi contador', 'My accountant'], ['libreta', 'Una libreta', 'A notebook'], ['cabeza', 'Mi cabeza', 'My head']];
export const KNOW: readonly Opt3[] = [['profit', '¿Estoy ganando?', 'Am I making money?'], ['cash', '¿Me alcanza para la nómina?', 'Can I make payroll?'], ['owed', '¿Quién me debe?', 'Who owes me?'], ['hire', '¿Puedo contratar?', 'Can I hire?'], ['price', '¿Estoy cobrando bien?', 'Am I charging enough?']];
export const KNOW_TECH: readonly Opt3[] = [['runway', '¿Cuánto tiempo me queda?', 'How long do we have?'], ['profit', '¿Cada cliente deja?', 'Does each customer pay off?'], ['hire', '¿Puedo contratar?', 'Can I hire?'], ['price', '¿Estoy cobrando bien?', 'Am I charging enough?'], ['cash', '¿Qué viene este mes?', 'What’s due this month?']];

/** What they'd like to know on Mondays, for this industry. */
export const knowOf = (s?: Sector) => s?.know ?? (s?.k === 'tech' ? KNOW_TECH : KNOW);

/** Line icons: 24-unit grid, 2px stroke, square caps. */
export const ICONS: Record<string, string> = {
  bowl: '<path d="M3 11h18a9 7 0 0 1-18 0z"/><path d="M8 7V4M12 7V3M16 7V4"/><path d="M7 21h10"/>',
  clinic: '<rect x="3" y="3" width="18" height="18"/><path d="M12 7v10M7 12h10"/>',
  bag: '<path d="M4 8h16l-1 13H5z"/><path d="M8.5 11V6a3.5 3.5 0 0 1 7 0v5"/>',
  wrench: '<path d="M14.5 3.5a5 5 0 0 0 5.9 6.6L10 20.5 5 21l.5-5L15.9 5.6a5 5 0 0 1-1.4-2.1z"/>',
  box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
  rocket: '<path d="M12 2c4 3 5 7 4.5 11L12 17l-4.5-4C7 9 8 5 12 2z"/><circle cx="12" cy="9" r="1.6"/><path d="M7.5 13 4 17l4-.5M16.5 13 20 17l-4-.5M10.5 19.5 12 22l1.5-2.5"/>',
  horn: '<path d="M3 10v5h4l9 5V5L7 10z"/><path d="M19.5 9.5v6M7 15l1.5 6"/>',
  case: '<rect x="3" y="7" width="18" height="13"/><path d="M9 7V4h6v3M3 13h18"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
};

export const sectorOf = (k: string) => SECTORS.find(s => s.k === k);
/** A stored key back to its label; unknown keys come back as they are. */
export const label = (opts: readonly Opt3[], k: string, L: 0 | 1) => opts.find(o => o[0] === k)?.[L + 1] ?? k;
