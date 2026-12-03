// A page for each kind of business: /socios/agencias, /portfolio/agencies and so on, in both languages. The ad says "Se busca
// taquería", so the page says taquería, skips "what's your business?" and shows what we'd build for one. A recipe changes what
// the visitor reads; it never changes the money, the 5%, the terms (it may add some) or the form's rules.
// ?k=<kind> is the exact word of an ad (/socios/agencias?k=seo). The key is the industry in bank.ts. Every text is [es, en].
// The examples are things we could build, never promises; the page says so. We never offer to bring an agency clients.
import type { Pair } from './bank';

type Row = readonly [Pair, Pair];
type Kind = { word: Pair; sub: string; p?: Pair; first?: readonly Row[] };
export type Audience = {
  l: Pair; path: Pair; word: Pair;            // `word` breaks into poster lines on |
  strip?: Pair; anywhere?: boolean;           // strip: says which agencies ("agencia" alone reads as a car dealership in Mexico)
  p: Pair; q: Pair; sys?: Pair; num: Pair; who: Pair; first: readonly Row[];
  yes?: readonly Pair[]; no?: readonly Pair[]; faq?: readonly Row[]; terms?: readonly Row[]; can?: readonly [Pair, Pair];   // can: [mx, us]
  k?: Record<string, Kind>;
};
export type Recipe = Audience & { key: string; sub: string; kind: string };

export const AUDIENCES: Record<string, Audience> = {
  agency: { l: ['Agencias', 'Agencies'], path: ['agencias', 'agencies'], word: ['Agencia', 'Agency'], strip: ['Marketing · Software · SEO · Diseño', 'Marketing · Software · SEO · Design'], anywhere: true,
    can: [['Agencias de tres personas o más, con clientes que pagan cada mes, en cualquier parte de México, dispuestas a compartir 30 días de números.', 'Agencies of three or more people with clients who pay every month, anywhere in Mexico, willing to share 30 days of numbers.'],
      ['Agencias de tres personas o más, con clientes que pagan cada mes, en Estados Unidos, dispuestas a compartir 30 días de números.', 'Agencies of three or more people with clients who pay every month, in the US, willing to share 30 days of numbers.']],
    terms: [[['Tus clientes', 'Your clients'], ['Son tuyos. No los buscamos ni les vendemos nada.', 'They’re yours. We don’t approach them or sell to them.']], [['Confidencialidad', 'Confidentiality'], ['Firmamos un acuerdo antes de ver cualquier dato, tuyo o de tus clientes.', 'We sign an agreement before seeing any data, yours or your clients’.']], [['El software', 'The software'], ['Es tuyo, también si nos recompras o si la agencia cierra.', 'It’s yours, even if you buy us out or the agency closes.']]],
    p: ['Tú construyes para tus clientes todo el día. Nosotros construimos lo que tu agencia nunca alcanza a hacer.', 'You build for clients all day. We build the software your agency never gets around to.'],
    q: ['¿Qué tipo de agencia es?', 'What kind of agency?'],
    sys: ['Software con tu nombre, para cobrar por algo más que horas. O lo que hoy te las quita. Se construye en 90 días.', 'Software with your name on it, so you can charge for more than hours. Or a fix for whatever eats them today. Built in 90 days.'],
    num: ['Qué cliente te deja y cuál te cuesta, contando las horas.', 'Which clients make you money and which cost you, hours included.'],
    who: ['“¿contrato o automatizo?”, “¿subo la iguala?”', '“do I hire or automate?”, “do I raise my retainers?”'],
    first: [[['Un portal con tu marca', 'A client portal with your brand'], ['Aprobaciones, entregas y resultados en un solo lugar. Otra agencia no lo puede copiar en su propuesta.', 'Approvals, deliverables and results in one place. Something another agency can’t copy into its pitch.']], [['La cuenta de cada cliente', 'The real math on each client'], ['Horas, cambios y lo que pagan, juntos. Sabes a quién subirle la iguala.', 'Hours, revisions and what they pay, side by side. You’ll know whose retainer to raise.']], [['Cotizaciones el mismo día', 'Same-day proposals'], ['Salen de tus proyectos anteriores. Tú solo revisas y mandas.', 'Drafted from your past projects. You review and send.']]],
    yes: [['Tienes clientes que te pagan cada mes.', 'You have clients who pay every month.'], ['Son tres personas o más.', 'There are three or more of you.'], ['Nos dejas ver 30 días de números.', 'You’ll share 30 days of numbers.']],
    no: [['Eres freelance, por ahora.', 'You freelance on your own, for now.'], ['Buscas a alguien que te consiga clientes.', 'You want someone to bring you clients.'], ['Buscas efectivo o un préstamo.', 'You’re after cash or a loan.']],
    faq: [[['Ya tenemos gente que programa. ¿Para qué ustedes?', 'We already have developers. Why you?'], ['Porque tus clientes siempre van primero, y lo tuyo se queda esperando. Nuestro equipo trabaja en lo tuyo.', 'Because client work always goes first and yours waits. Our team works on yours.']], [['¿Van a buscar a mis clientes?', 'Will you go after my clients?'], ['No. Queda por escrito en el contrato.', 'No. It’s written into the agreement.']], [['¿Van a ver datos de mis clientes?', 'Will you see my clients’ data?'], ['Solo lo necesario para medir, y firmamos confidencialidad antes de ver nada.', 'Only what we need to measure, and we sign a confidentiality agreement before seeing anything.']], [['¿De quién es el software?', 'Who owns the software?'], ['Tuyo, también si nos recompras o si la agencia cierra.', 'You do, even if you buy us out or the agency closes.']]],
    k: {
      seo: { word: ['Agencia SEO', 'SEO agency'], sub: 'seo',
        p: ['Tú posicionas a tus clientes todo el día. Nosotros construimos lo que tu agencia nunca alcanza a hacer.', 'You get clients found all day. We build the software your agency never gets around to.'],
        first: [[['Quién sale en las respuestas de IA', 'Who shows up in AI answers'], ['Cada semana, qué dicen ChatGPT y Google de cada cliente, con tu marca.', 'Every week, what ChatGPT and Google say about each client, under your brand.']], [['Auditorías para prospectos', 'Audits for prospects'], ['Pegas su página y sale una revisión con tu criterio y tu logo.', 'Paste their site and get a review with your judgment and your logo.']], [['La cuenta de cada cliente', 'The real math on each client'], ['Horas contra iguala. Sabes a quién subírsela.', 'Hours against retainer. You’ll know whose to raise.']]] },
      software: { word: ['Fábrica|de software', 'Dev shop'], sub: 'software',
        p: ['Tú construyes el producto de otros todo el día. Nosotros construimos el tuyo.', 'You build other people’s products all day. We build yours.'],
        first: [[['El producto que tienes en pausa', 'The product you keep pausing'], ['El que empezaron y los clientes fueron empujando. Lo terminamos y lo ponemos en vivo.', 'The one you started and client work kept pushing back. We finish it and put it live.']], [['Mantenimiento con agentes', 'Maintenance run by agents'], ['Vigilan los sistemas de tus clientes, avisan y proponen el arreglo. Tú cobras la póliza.', 'They watch your clients’ systems, flag problems and propose the fix. You bill the support plan.']], [['Estimados con tu historial', 'Estimates from your own history'], ['Cuánto tardaron de verdad los proyectos parecidos, antes de dar precio.', 'How long similar projects really took, before you name a price.']]] } } },
  food: { l: ['Restaurantes', 'Restaurants'], path: ['restaurantes', 'restaurants'], word: ['Restaurante', 'Restaurant'],
    p: ['Pedidos, comisiones, merma, caja. Dinos qué te estorba y lo construimos.', 'Orders, delivery fees, waste, the till. Tell us what’s in your way and we build it.'], q: ['¿Qué tipo de lugar es?', 'What kind of place?'],
    num: ['Qué platillo te deja y qué día se te va el dinero.', 'Which dishes make money and which days lose it.'], who: ['“¿abro otra sucursal?”, “¿subo precios?”', '“do I open a second one?”, “do I raise prices?”'],
    first: [[['Pedidos directos', 'Direct orders'], ['Te piden a ti, sin comisión de la app.', 'Customers order from you, with no app fee.']], [['Inventario que avisa', 'Stock that warns you'], ['Qué se va a acabar y qué se está echando a perder.', 'What’s about to run out and what’s going to waste.']], [['Corte sin calculadora', 'Closing without a calculator'], ['Efectivo, terminal y apps, cuadrados al cerrar.', 'Cash, cards and apps, matched at closing time.']]],
    k: { taqueria: { word: ['Taquería', 'Taquería'], sub: 'taqueria' }, tortilleria: { word: ['Tortillería', 'Tortilla shop'], sub: 'tortilleria' } } },
  health: { l: ['Clínicas', 'Clinics'], path: ['clinicas', 'clinics'], word: ['Clínica', 'Clinic'],
    p: ['Citas, faltas, mensajes a medianoche. Dinos qué te estorba y lo construimos.', 'Bookings, no-shows, midnight messages. Tell us what’s in your way and we build it.'], q: ['¿Qué tipo de lugar es?', 'What kind of place?'],
    num: ['Cuántas citas se pierden y qué servicio te deja más.', 'How many appointments you lose and which service earns most.'], who: ['“¿contrato a otro doctor?”, “¿subo precios?”', '“do I hire another doctor?”, “do I raise prices?”'],
    first: [[['Agenda que confirma sola', 'A calendar that confirms itself'], ['Recuerda la cita, mueve la que no puede y llena el hueco.', 'It reminds, reschedules and fills the gap.']], [['Anticipo al agendar', 'Deposits at booking'], ['Quien aparta, llega.', 'People who pay to hold a time show up.']], [['Pacientes que regresan', 'Patients who come back'], ['Les escribe cuando ya les toca.', 'It writes to them when they’re due.']]] },
  tech: { l: ['Startups', 'Startups'], path: ['startups', 'startups'], word: ['Startup', 'Startup'],
    p: ['Tu producto ya está en vivo y faltan manos. Nosotros ponemos la ingeniería.', 'Live product, real customers, not enough hands. We bring the engineering.'], q: ['¿Qué construyen?', 'What are you building?'],
    num: ['Qué usan, dónde se van y cuánto deja cada cliente.', 'What people use, where they leave and what each customer is worth.'], who: ['“¿qué construimos primero?”, “¿ya contrato?”', '“what do we build first?”, “is it time to hire?”'],
    first: [[['Lo que sigue en tu lista', 'The next thing on your list'], ['Lo que tus clientes ya te pidieron, en vivo.', 'What customers already asked for, live.']], [['Ver qué usan', 'See what people use'], ['En qué paso se van los que prueban.', 'The step where people who try it leave.']], [['Menos caídas', 'Fewer outages'], ['Pruebas y alertas antes de que te escriba un cliente.', 'Tests and alerts before a customer writes in.']]] },
  service: { l: ['Instaladores', 'Contractors'], path: ['instaladores', 'contractors'], word: ['Instalador', 'Contractor'],
    p: ['Cotizaciones, agenda, anticipos. Dinos qué te estorba y lo construimos.', 'Quotes, scheduling, deposits. Tell us what’s in your way and we build it.'], q: ['¿A qué te dedicas?', 'What’s your trade?'],
    num: ['Qué trabajo te dejó y cuál te costó.', 'Which jobs made money and which cost you.'], who: ['“¿compro otra camioneta?”, “¿subo precios?”', '“do I buy another truck?”, “do I raise prices?”'],
    first: [[['Cotizar desde la visita', 'Quote from the driveway'], ['Sale del celular antes de que te vayas.', 'It goes out from your phone before you leave.']], [['Seguimiento que no se olvida', 'Follow-up that never forgets'], ['Le escribe a quien no contestó.', 'It writes to the people who went quiet.']], [['Saber qué trabajo dejó', 'Know which jobs paid'], ['Material, horas y cobro, por trabajo.', 'Materials, hours and payment, job by job.']]] },
};

export const audienceOf = (slug: string) => Object.keys(AUDIENCES).find(k => AUDIENCES[k].path.includes(slug));
export function recipe(key: string, kind = ''): Recipe {
  const a = AUDIENCES[key], k = a.k && Object.hasOwn(a.k, kind) ? a.k[kind] : undefined;
  return { ...a, ...k, key, sub: k?.sub ?? '', kind: k ? kind : '', strip: k ? undefined : a.strip };
}
