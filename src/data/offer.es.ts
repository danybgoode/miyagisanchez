// The studio in Spanish: the same offer as src/data/offer.ts, written for Mexico (tuteo), not translated word by word.
// Same shapes as the English file, so the views take either one. Change one, change the other.
// Same rules: we join the client's team and their lead sets the priorities; no prices, no founder name.
import type { Hero } from './offer';

export const ORG_ES = {
  oneLiner: 'Un estudio de ingeniería de producto en la Ciudad de México. Ingenieros senior que se suman a tu equipo, aprenden cómo se hace de verdad el trabajo y lo resuelven con IA.',
  hours: 'Lunes a viernes, 9 a 18 h, Ciudad de México',
} as const;

export const WORK_ES: Record<string, { kind: string; p: string; proof: readonly [string, string] }> = {
  'miyagi-sanchez': { kind: 'Marketplace', p: 'Describe lo que vendes y ten tu tienda. Sin comisión.', proof: ['1,000+', 'cambios lanzados desde junio de 2026'] },
  'golden-frijoles': { kind: 'Práctica de producto con IA', p: 'Planea con agentes, lanza y comprueba si funcionó.', proof: ['1,800+', 'cambios desde julio de 2026, públicos en GitHub'] },
  'panfleto': { kind: 'Producto de noticias', p: 'Un periódico diario para México: la redacción, su CMS y un lector que arma tu propia edición.', proof: ['24 h', 'de noticias de fuentes que verifica la redacción, ordenadas por cuántos medios las publicaron'] },
  'dineros': { kind: 'Producto de datos', p: 'El gasto público de México en español claro, hecho con datos oficiales.', proof: ['Cada cifra', 'enlaza al archivo de donde salió'] },
  'tally': { kind: 'Analítica y monitoreo', p: 'Nuestra propia analítica y monitoreo, sin cookies.', proof: ['Una docena', 'de nuestros proyectos corren en ella'] },
  'horrorificoh': { kind: 'Juego de terror en el navegador', p: 'Terror que vive en internet: sitios que parecen startups reales, hasta que te registras.', proof: ['10', 'empresas inventadas y un modo historia, en inglés y español'] },
  'battle-for-la-roma': { kind: 'Juego de estrategia', p: 'Estrategia en tiempo real en una Ciudad de México satírica. La renta sube sola.', proof: ['5', 'mapas, 3 capítulos de campaña y salas privadas en línea'] },
};

/** BUILT in Spanish: same markers. */
export const BUILT_ES = 'Antes del estudio, nuestra gente construyó la plataforma global de recompensas de [AB InBev], un sistema de reseñas usado en todo el e-commerce de [Falabella], remesas con bitcoin en [Telmex] desde 2012, y dirigió equipos de producto en [Nueva York] y la [Ciudad de México]. {Ahora construimos los nuestros.}';

export const SHIFT_ES = {
  was: 'Desarrollador “backend senior”',
  now: [
    { icon: 'sit', h: 'Sentarse con el negocio' },
    { icon: 'process', h: 'Entender el proceso' },
    { icon: 'agent', h: 'Resolverlo con IA' },
    { icon: 'week', h: 'Esa misma semana' },
  ],
  table: [
    ['El puesto', 'Desarrollador “backend senior”', 'Alguien que entiende el negocio'],
    ['Empieza con', 'Un ticket', 'Sentarse con el negocio'],
    ['Conoce', 'El stack', 'El stack y el proceso'],
    ['Lo resuelve', 'A mano, el próximo sprint', 'Con IA, esa misma semana'],
    ['Le dicen', 'Desarrollador', 'Forward deployed engineer'],
  ],
} as const;

export const INSIDE_ES = [
  { h: 'Tus rituales, no los nuestros', p: 'Tu daily, tu planeación, tu tablero. Nos sumamos al proceso que ya tienes.', who: ['lead', 'rituals'], home: true },
  { h: 'Primero observar, luego construir', p: 'Antes de la primera línea de código, tiempo con quienes hacen el trabajo.', who: ['support', 'users'], home: false },
  { h: 'Hablar con todos', p: 'Devs, diseño, soporte, ventas, usuarios. La mejor herramienta es una pregunta a la persona correcta.', who: ['lead', 'devs', 'design', 'support', 'users'], home: false },
  { h: 'Cambios chicos, tu revisión', p: 'Pull requests chicos, que pasan por tu code review y tu CI.', who: ['devs'], home: true },
  { h: 'Tu líder pone las prioridades', p: 'Llevamos opciones, costos y números. Tu equipo dice qué va primero.', who: ['lead'], home: true },
  { h: 'Medirlo juntos', p: 'Acordamos qué significa “mejor” antes de lanzar. Después lo revisamos juntos.', who: ['lead', 'design', 'users'], home: false },
  { h: 'Escribirlo y entregarlo', p: 'Lo que construimos, tu equipo lo puede operar sin nosotros.', who: ['lead', 'devs', 'rituals'], home: true },
] as const;

const WHERE = { q: '¿Dónde están?', a: 'En la Ciudad de México. Trabajamos de lunes a viernes, de 9 a 18 h, dentro de tu equipo: tu daily es nuestro daily.' };
const REPLACE = { q: '¿Reemplazan a nuestros ingenieros?', a: 'No. Trabajamos junto a ellos: sus convenciones, su code review, su forma de lanzar. ¿Todavía no tienes ingenieros? Somos los primeros, y dejamos todo escrito para los que contrates.' };

export const STUDIO_ES = {
  eyebrow: 'Estudio de ingeniería de producto · Ciudad de México',
  wa: 'Hola, quiero platicar sobre ingeniería de producto para mi equipo.',
  heroes: {
    business: { h1: 'Ingenieros de producto que entienden el negocio.', spray: 'entienden el negocio.', sub: ORG_ES.oneLiner },
    products: { h1: 'Operamos nuestros productos. Luego te ayudamos con el tuyo.', spray: 'con el tuyo.', sub: 'Un estudio de ingeniería de producto con siete productos propios en vivo. Nuestros ingenieros llegan a tu equipo con las mismas costumbres: hablar con usuarios, lanzar en chico, comprobar que funcionó.' },
  } satisfies Record<string, Hero>,
  ways: [
    { art: 'team', h: 'Un ingeniero en tu equipo', p: 'Un ingeniero de producto senior en tu equipo, por mes. Tu daily, tu repo, tu revisión.', href: '/es/fde', cta: 'Cómo funciona' },
    { art: 'build', h: 'Constrúyelo con nosotros', p: 'Un producto o una función, de la primera llamada a estar en vivo. Precio fijo por etapa, acordado antes de empezar.' },
    { art: 'ops', h: 'IA en tu operación', p: 'Encontramos el proceso que se come la semana de tu equipo y lo automatizamos con quienes lo llevan.' },
  ],
  faq: [
    { q: '¿Con quién voy a trabajar?', a: 'Con un ingeniero de producto senior que se suma a tu equipo: tu daily, tu repo, tu tablero. Quien está en la primera llamada es quien llega.' },
    { q: '¿En qué se diferencia de contratar, o de una agencia?', a: 'Contratar toma meses. Una agencia trabaja desde afuera, con lo que le pasas. Nosotros trabajamos dentro de tu equipo, con tu gente, desde la primera semana.' },
    REPLACE,
    { q: '¿Y si mejor le preguntamos a la IA?', a: 'Para el código, muchas veces sí. Pero no estaba en la sala cuando soporte explicó por qué un reembolso lleva nueve pasos. Nosotros sí.' },
    { q: '¿Cómo cobran?', a: 'Un precio fijo por etapa, o un precio mensual por un ingeniero en tu equipo. Se acuerda en la llamada, antes de empezar.' },
    WHERE,
  ],
} as const;

export const FDE_ES = {
  eyebrow: 'Ingenieros de producto en tu equipo · por mes',
  wa: 'Hola, buscamos un ingeniero de producto para nuestro equipo. ¿Platicamos?',
  sub: 'Ingenieros de producto senior que se suman a tu equipo: tu daily, tu repo, tus clientes. Aprenden cómo se hace de verdad el trabajo y lo resuelven con IA. Por mes.',
  heroes: {
    standup: { h1: 'En tu daily esta semana.', spray: 'esta semana.', art: 'job' },
    today: { h1: '¿Contratando? Empezamos hoy.', spray: 'Empezamos hoy.', art: 'chat' },
  },
  ads: {} as Record<string, Hero>,
  what: 'Un forward deployed engineer es un ingeniero que trabaja dentro del equipo del cliente, no detrás de una fila de tickets. Se sienta con el negocio, aprende el proceso como de verdad ocurre y lo resuelve, muchas veces con IA, esa misma semana.',
  versus: [
    { art: 'hire', h: 'Contratar', p: ['Empieza en dos o tres meses', 'Dentro de tu equipo, algún día', 'Reclutamiento, ofertas, avisos de salida'] },
    { art: 'agency', h: 'Agencia', p: ['Empieza en semanas', 'Fuera de tu equipo, con lo que le pasas', 'Lo que aprendió se va con ella'] },
    { art: 'fde', h: 'Ingeniero en tu equipo', p: ['Empieza en días', 'Dentro de tu equipo: tu daily, tu repo, tu revisión', 'Todo queda escrito y entregado'] },
  ],
  week: [
    { d: 'Lun', h: 'Conectarse', team: 'Tu daily. Tiempo con tu líder: qué urge y a quién preguntarle.', biz: '', code: 'Accesos, el repo corriendo, tu pipeline leído de principio a fin.' },
    { d: 'Mar', h: 'Observar', team: 'Un café con cada dev: cómo trabaja, qué arreglaría.', biz: 'Junto a soporte, operaciones o ventas mientras hacen el trabajo real.', code: 'Leer el código detrás de lo que acabamos de ver.' },
    { d: 'Mié', h: 'Mapear', team: 'Dos o tres problemas, con opciones y costos. Tu líder escoge.', biz: 'El proceso dibujado como ocurre, no como dice la wiki.', code: 'Programar en pareja con uno de tus devs en esa parte del código.' },
    { d: 'Jue', h: 'Primer cambio', team: 'Tus devs lo revisan como cualquier otro pull request.', biz: 'Una prueba con la persona que tenía el problema.', code: 'Un pull request chico, por tu revisión y tu CI.' },
    { d: 'Vie', h: 'Mostrarlo', team: 'Un demo en tu ritual. La próxima semana, ordenada con tu líder.', biz: 'La persona que tenía el problema ya lo usa de verdad.', code: 'En vivo, con tu forma de lanzar. Notas escritas.' },
  ],
  engagements: [
    { h: 'Por mes', tag: 'Mientras sirva', p: 'Un ingeniero de producto senior en tu equipo, el tiempo que haga falta.' },
    { h: 'Sprint', tag: 'De dos a cuatro semanas', p: 'Un problema, de principio a fin, a precio fijo.' },
    { h: 'Suma otro', tag: 'Cuando ya funciona', p: 'Un segundo ingeniero, cuando el primero ya te demostró que vale la pena.' },
  ],
  offer: { tag: 'Diciembre', h: 'Dos lugares para equipos fundadores.', p: 'Resolvemos tu primer problema gratis, a cambio de contar el caso.', cta: 'Quiero un lugar' },
  faq: [
    { q: '¿Esto es staff augmentation?', a: 'Se parece. El staff augmentation manda manos para tus tickets. Nosotros mandamos a alguien que pregunta por qué existe el ticket, y luego lo cierra de todos modos, con tu revisión.' },
    { q: '¿Qué tan rápido pueden empezar?', a: 'Casi siempre la misma semana. Si no podemos, te lo decimos en la llamada.' },
    { q: '¿Quién va a llegar?', a: 'Un ingeniero de producto senior. Quien está en la primera llamada es quien está en tu daily.' },
    REPLACE,
    { q: '¿De quién es el código?', a: 'Tuyo. Trabajamos en tu repo, con tus herramientas y en tus cuentas desde el primer día, así que no hay nada que devolver.' },
    { q: '¿Cómo cobran?', a: 'Un precio mensual por un ingeniero en tu equipo, o un precio fijo por un sprint. El precio y las condiciones se acuerdan antes de empezar.' },
    WHERE,
  ],
} as const;

/** /en/businesses: the English twin of /negocios, for owners in Mexico City who read English. */
export const NEGOCIOS_EN = {
  wa: 'Hi, I’d like to know what I can automate in my business.',
  verticals: [
    { h: 'Aesthetic clinics and medical spas', pain: 'People write at midnight asking for prices, and by the time you answer they’ve booked somewhere else.', first: 'An agent that answers, books, takes the deposit, sends the reminder a day before, and reminds each patient of their touch-up at three months.' },
    { h: 'Practices: dermatology, plastic surgery', pain: 'Weeks go by between the consultation and the surgery, and consultations nobody follows up go cold.', first: 'Automatic follow-up on every consultation, instructions before and after the visit, and answers in Spanish or English.' },
    { h: 'Training studios', pain: 'January fills the classes. By March, half of the new people have stopped coming.', first: 'WhatsApp follow-up from the first class to the fifth, and an alert when someone stops coming, so you can win them back in time.' },
    { h: 'Accounting firms', pain: 'Every month you chase dozens of clients for invoices and bank statements before the 17th.', first: 'Monthly reminders, documents that arrive by WhatsApp into a folder per client, and a list of who’s missing.' },
  ],
  steps: [
    { n: '01', h: 'We listen', p: 'Twenty minutes on a call, or we come to you. You tell us how your business runs and what eats your day.' },
    { n: '02', h: 'We pick what to automate', p: 'One or two things that really give you time back. Not a new system.' },
    { n: '03', h: 'We leave it running', p: 'Connected to your WhatsApp and your calendar, in days, not months. A person checks everything before it goes live.' },
    { n: '04', h: 'We show you how to use it', p: 'You and your team know how it works and how to turn it off. Everything stays in your accounts.' },
  ],
  faq: [
    { q: 'Is it a chatbot?', a: 'Not only. A bot answers chats. What we leave running books, collects and follows up for you, connected to your WhatsApp and your calendar, and hands you the conversation when it needs a person.' },
    { q: 'Do I have to change systems?', a: 'No. We work with what you already use: your WhatsApp, your calendar, your spreadsheet or your software. If something isn’t worth automating, we’ll say so.' },
    { q: 'How much does it cost?', a: 'For the first 5 businesses in Mexico City, the first automation is on us, in exchange for telling your story. After that, a fixed price we agree with you before starting.' },
    { q: 'What about my customers’ or patients’ data?', a: 'It stays in your accounts. We don’t sell it or share it, and we tell you what data each automation touches before we turn it on.' },
    { q: 'Where are you?', a: 'In Mexico City. We can talk on a call or come and see you.' },
  ],
} as const;
