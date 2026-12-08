// The offer on /socios (Mexico) and /portfolio (US), each in Spanish and English: four pages, one view (src/views/Apply.astro).
// The market decides the offer (currency, cap, terms, how we reply); the language never does.
// Copy rules: say what we put in, never open with "it's not money"; "up to 5%", never "we want 5%"; "negocios locales",
// never "de barrio"; no fear-openers. Urgency is only what is true: the places left come from the applications table
// (status = 'partner') and the month from the calendar. Nothing here may be edited into a countdown.
import type { Pair } from './bank';
import type { Recipe } from './audiences';

export type Market = 'mx' | 'us';
export type Lang = 'es' | 'en';
export type Hero = 'poster' | 'places';
export const PLACES = 5;
export const CLOSES = '2027-01-29';

export const PATHS: Record<Market, Record<Lang, string>> = { mx: { es: '/socios', en: '/socios/en' }, us: { es: '/portfolio/es', en: '/portfolio' } };
/** A market's page in a language, or its page for one kind of business. */
export const pathOf = (m: Market, l: Lang, a?: { path: Pair }) => PATHS[m][l] + (a ? `/${a.path[l === 'en' ? 1 : 0]}` : '');
export const PROGRAM: Record<Market, string> = { mx: 'socios-mx', us: 'portfolio-us' };
export const VALUE: Record<Market, readonly string[]> = { mx: ['$90,000', '$30,000', '$15,000', '$65,000'], us: ['$18,000', '$6,000', '$3,000', '$13,000'] };

/** Width of each poster word at font-size 1 (Archivo 900 condensed; DB Matriz for the nouns), so it fills its line without JavaScript. */
export const WIDTH: Record<string, number> = { 'Se busca': 3.544, Wanted: 3.193, restaurante: 5.417, restaurant: 4.955, 'clínica': 3.064, clinic: 2.544, tienda: 2.794, shop: 2.061,
  instalador: 4.865, contractor: 5.215, distribuidor: 5.419, distributor: 5.069, startup: 3.399, despacho: 4.056, firm: 1.734, negocio: 3.393, business: 3.803,
  Agencia: 3.396, Agency: 3.069, 'Agencia SEO': 4.991, 'SEO agency': 4.664, 'Fábrica': 3.208, 'de software': 5.296, 'Dev shop': 3.632, 'Taquería': 3.758, 'Tortillería': 4.979, 'Tortilla shop': 5.786,
  Restaurante: 5.417, Restaurant: 4.955, 'Clínica': 3.064, Clinic: 2.544, Startup: 3.399, Instalador: 4.865, Contractor: 5.215 };

const MONTHS: readonly Pair[] = [['enero', 'January'], ['febrero', 'February'], ['marzo', 'March'], ['abril', 'April'], ['mayo', 'May'], ['junio', 'June'], ['julio', 'July'], ['agosto', 'August'], ['septiembre', 'September'], ['octubre', 'October'], ['noviembre', 'November'], ['diciembre', 'December']];
const CUTOFF = 18;
/** Measuring takes 30 days and works best on a whole calendar month. Before the 18th a call still fits before the next one starts. */
export function calendar(now = new Date()) {
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now).split('-').map(Number);
  const talk = y * 12 + (m - 1) + (d < CUTOFF ? 0 : 1);
  return { day: CUTOFF, talk: MONTHS[talk % 12], measure: MONTHS[(talk + 1) % 12], propose: MONTHS[(talk + 2) % 12] };
}

export function offer(market: Market, lang: Lang, left = PLACES, now = new Date(), R?: Recipe) {
  const L = lang === 'en' ? 1 : 0, t = (p: Pair) => p[L], mx = market === 'mx', v = VALUE[market], c = calendar(now);
  const cap = mx ? t(['$200,000', 'MX$200,000']) : t(['US$40,000', '$40,000']);
  const name = mx ? 'Socios Bonsai' : 'The Bonsai Portfolio', place = mx ? t(['México', 'Mexico']) : t(['Estados Unidos', 'United States']);
  const deal = t(['Ganamos hasta el 5% de lo que crezcas, y solo si creces.', 'We earn up to 5% of the growth, and only if you grow.']);
  // Round 1 closes Fri 29 Jan 2027 (owner, 7 Dec 2026): the date shows beside the places until that day ends in Mexico City.
  const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(now), closeT = ymd <= CLOSES ? t(['Cierra el 29 de enero', 'Closes Jan 29']) : '';
  const leftT0 = left > 0 ? t([left === 1 ? `Queda 1 de ${PLACES} lugares` : `Quedan ${left} de ${PLACES} lugares`, `${left} of ${PLACES} places left`]) : t(['Los 5 lugares están tomados: aplica para la siguiente ronda', 'All 5 places are taken: apply for the next round']);
  const leftT = closeT && left > 0 ? `${leftT0} · ${closeT}` : leftT0;
  const path = pathOf(market, lang, R), word = R ? t(R.word).replace('|', ' ') : '', pays = t(['Tú pagas $0.', 'You pay $0.']);
  const share = `https://despachobonsai.com${path}?utm_source=${lang === 'es' ? 'whatsapp' : 'share'}&utm_medium=share&utm_campaign=pasalo`;
  return {
    path, name, place, cap, left, leftT, deal,
    title: R ? t([`${name} · Se busca ${/SEO/.test(word) ? word : word.toLowerCase()}: hasta ${cap} en tecnología`, `${name} · Wanted: ${/SEO/.test(word) ? word : word.toLowerCase()}. Up to ${cap} of technology`]) : t([`${name} · Se busca negocio: hasta ${cap} en tecnología`, `${name} · Wanted: a business. Up to ${cap} of technology`]),
    description: R ? `${t(R.p)} ${t([`Hasta ${cap} en tecnología.`, `Up to ${cap} of technology.`])} ${pays} ${deal}` : t([`Buscamos ${PLACES} negocios en ${mx ? 'México' : 'Estados Unidos'} para ponerles hasta ${cap} en tecnología. Tú pagas $0. ${deal}`,
      `We’re looking for ${PLACES} businesses in ${mx ? 'Mexico' : 'the US'} to put up to ${cap} of technology into. You pay $0. ${deal}`]),
    wanted: t(['Se busca', 'Wanted']), reward: t(['Recompensa', 'Reward']), rewardV: t([`Hasta ${cap} en tecnología`, `Up to ${cap} of technology`]),
    posterP: R ? `${t(R.p)} ${pays} ${deal}` : t([`La construimos, la operamos 12 meses y tú pagas $0. ${deal}`, `We build it, run it for 12 months, and you pay $0. ${deal}`]),
    placesH: left === 1 ? t(['Queda un lugar. Puede ser tuyo.', 'One place left. It could be yours.']) : t([`${left === 5 ? 'Cinco' : left} lugares. Uno puede ser tuyo.`, `${left === 5 ? 'Five' : left} places. One could be yours.`]),
    placesP: R ? `${t(R.p)} ${t([`Hasta ${cap} en tecnología para cada negocio.`, `Up to ${cap} of technology for each business.`])} ${pays} ${deal}` : t([`Hasta ${cap} en tecnología para cada negocio. Tú pagas $0. ${deal}`, `Up to ${cap} of technology for each business. You pay $0. ${deal}`]),
    you: t(['¿Tú?', 'You?']), taken: t(['Tomado', 'Taken']),
    q1: t(['¿Qué negocio tienes?', 'What’s your business?']), qk: R && t(R.q), others: t(['Tengo otro negocio', 'I have a different business']), q1p: t(['Tócalo y empiezas a aplicar. Son 2 minutos.', 'Tap it and you’ve started applying. It takes 2 minutes.']) + (closeT ? ` ${closeT}.` : ''), apply: t(['Aplicar', 'Apply']),
    putsH: t(['Lo que ponemos', 'What we put in']),
    puts: [
      { h: t(['Tu sistema', 'Your system']), v: v[0], p: t(R?.sys ?? ['Lo que más te estorba, resuelto y conectado a lo que ya usas. Se construye en 90 días.', 'The thing most in your way, fixed and connected to what you already use. Built in 90 days.']) },
      { h: t(['Agentes que lo cuidan', 'Agents that run it']), v: v[1], p: t(['Vigilan, arreglan y te reportan durante 12 meses.', 'They watch, fix and report for 12 months.']) },
      { h: t(['Tus números', 'Your numbers']), v: v[2], p: t(R?.num ?? ['Tu propio tablero: lo que antes adivinabas, todos los días.', 'Your own dashboard: what you used to guess, every day.']) },
      { h: t(['Una persona', 'A person']), v: v[3], p: t(['96 horas al año con alguien de nuestro equipo: ', '96 hours a year with someone from our team: ']) + t(R?.who ?? ['“¿abro otra sucursal?”, “¿subo precios?”', '“do I open a second one?”, “do I raise prices?”']) + '.' },
    ],
    pay: { h: t(['Lo que pagas', 'What you pay']), v: '$0.00', p: t([`Valuado en hasta ${cap}.`, `Worth up to ${cap}.`]) },
    firstH: t(['Lo que podríamos construir primero', 'What we could build first']), first: (R?.first ?? []).map(([h, p]) => [t(h), t(p)] as [string, string]),
    firstP: t(['Son ejemplos. Lo elegimos juntos después de medir 30 días.', 'These are examples. We choose together after measuring for 30 days.']),
    dealH: t(['El trato', 'The deal']),
    dealRows: [
      [t(['Hasta el 5%', 'Up to 5%']), t(['De las utilidades, y se gana entregando. Si no entregamos, no ganamos.', 'Of profits, earned as we deliver. If we don’t deliver, we don’t earn.'])],
      [t(['Tú mandas', 'You decide']), t(['Sin voto, sin firma, sin opinión sobre precios o personal.', 'No vote, no signature, no say in prices or staff.'])],
      [t(['Recompra cuando quieras', 'Buy us out anytime']), t(['A un precio que fijamos juntos el día que firmamos.', 'At a price we set together the day we sign.'])],
      [t(['Si cierra, perdemos nosotros', 'If it closes, we lose']), t(['No nos debes nada y te quedas con el sistema y tus datos.', 'You owe us nothing, and you keep the software and your data.'])],
    ] as [string, string][],
    termsH: t(['Leer las bases completas', 'Read the full terms']),
    terms: [
      [t(['Participación', 'Stake']), mx ? t(['Hasta el 5% de las utilidades (o de las acciones, si tu negocio es una sociedad). Si la cuenta da más, reducimos lo que construimos, no tu parte.', 'Up to 5% of profits (or of the shares, if your business is a company). If the math says more, we shrink what we build, not your share.'])
        : t(['Hasta el 5% de las utilidades (un profits interest si es LLC, un SAFE si es startup). Si la cuenta da más, reducimos lo que construimos, no tu parte.', 'Up to 5% of profits (a profits interest for an LLC, a SAFE for a startup). If the math says more, we shrink what we build, not your share.'])],
      [t(['Se gana entregando', 'Earned, not given']), t(['Nuestra parte se gana por entregas: sistema funcionando, 30 días en uso, primera mejora medida y el mes 12. Si no entregamos, no ganamos.', 'Our share vests at milestones: system live, 30 days in use, first measured gain, month 12. We stop delivering, we stop earning.'])],
      [t(['Sin control', 'No control']), t(['No votamos, no firmamos cuentas, no decidimos precios, personal ni horarios.', 'No vote, no seat, no signature on accounts, no say in prices, staff or hours.'])],
      [t(['Recompra', 'Buy-back']), t(['Puedes recomprar nuestra parte cuando quieras, a un precio que fijamos juntos el día que firmamos.', 'Buy our share back anytime, at a price we set together the day we sign.'])],
      [t(['Cómo cobramos', 'How we get paid']), t(['Nuestro porcentaje de la utilidad del año, leído del tablero que los dos vemos. Sin utilidad, no hay pago.', 'Our percentage of the year’s profit, read from the dashboard we both see. No profit, no payment.'])],
      [t(['Si el negocio cierra', 'If it closes']), t(['Perdemos nosotros. No nos debes nada, y te quedas con el sistema y tus datos.', 'We lose. You owe us nothing, and you keep the software and your data.'])],
      [t(['Salida', 'Exit']), t(['Solo podemos venderle nuestra parte a ti. Nunca llega un tercero a tu puerta.', 'We can only sell our share back to you. No third party ever shows up at your door.'])],
      ...(R?.terms ?? []).map(([h, p]) => [t(h), t(p)] as [string, string]),
      [t(['Quién puede aplicar', 'Who can apply']), R?.can ? t(R.can[mx ? 0 : 1]) : mx ? t(['Negocios que ya venden, o con un producto ya en vivo, que tú operas, en cualquier parte de México, dispuestos a compartir 30 días de números.', 'Businesses already selling, or with a live product, that you run yourself, anywhere in Mexico, willing to share 30 days of numbers.'])
        : t(['Negocios que ya venden, o con un producto ya en vivo, que tú operas, en Estados Unidos, dispuestos a compartir 30 días de números.', 'Businesses already selling, or with a live product, that you run yourself, in the US, willing to share 30 days of numbers.'])],
    ] as [string, string][],
    yesH: t(['Es para ti si', 'It’s for you if']), yes: R?.yes?.map(t) ?? [t(['Ya vendes, o tu producto ya está en vivo.', 'You already sell, or your product is live.']), t(['Tú lo operas todos los días.', 'You run it every day.']), t(['Nos dejas ver 30 días de números.', 'You’ll share 30 days of numbers.'])],
    noH: t(['Todavía no, si', 'Not yet, if']), no: R?.no?.map(t) ?? [t(['Es una idea sin clientes.', 'It’s an idea without customers.']), t(['Buscas efectivo o un préstamo.', 'You’re after cash or a loan.']), t(['Nadie puede tomar decisiones contigo.', 'Nobody on your side can make decisions.'])],
    whenH: t([`Aplica en ${c.talk[0]}, empieza a medir en ${c.measure[0]}`, `Apply in ${c.talk[1]}, start measuring in ${c.measure[1]}`]),
    whenP: t([`Medir toma 30 días. Si platicamos antes del ${c.day} de ${c.talk[0]}, tu primer mes completo es ${c.measure[0]} y en ${c.propose[0]} ya hay propuesta. Después de esa fecha seguimos recibiendo aplicaciones; solo empiezas un mes más tarde.`,
      `Measuring takes 30 days. If we talk before ${c.talk[1]} ${c.day}, your first full month is ${c.measure[1]} and there’s a proposal in ${c.propose[1]}. We keep taking applications after that; you just start a month later.`]),
    workH: t(['Lo que ya construimos y operamos', 'What we’ve built and run']), workA: t(['Ver cómo lo hicimos', 'See how we did it']),
    work: [['Miyagi Sánchez', t(['Un mercado sin comisiones para México, en producción.', 'A no-commission marketplace for Mexico, live in production.'])], ['Golden Frijoles', t(['Los agentes con los que planeamos, construimos y medimos.', 'The AI agents we plan, build and measure our own work with.'])], ['Dineros', t(['El gasto público de México explicado, con datos oficiales.', 'Mexico’s public spending explained, from official data.'])]] as [string, string][],
    faq: [
      ...(R?.faq ?? []).map(([q, a]) => ({ q: t(q), a: t(a) })),
      { q: t(['¿Es dinero?', 'Is this cash?']), a: t([`Ponemos tecnología: el sistema, los agentes que lo cuidan y una persona de nuestro equipo, valuados en hasta ${cap} por negocio. No hay préstamo ni intereses.`, `We put in technology: the system, the agents that maintain it and a person from our team, worth up to ${cap} per business. No loan, no interest.`]) },
      { q: t(['¿Y si no crezco?', 'What if I don’t grow?']), a: t(['No nos pagas. Sin utilidad, no hay pago. Te quedas con el sistema y tus datos.', 'You don’t pay us. No profit, no payment. You keep the software and your data.']) },
      ...(R ? [] : [{ q: t(['¿Qué negocios buscan?', 'What businesses are you looking for?']), a: t(['Cualquiera que ya venda y que tú operes: restaurantes, clínicas, tiendas, instaladores, distribuidores, despachos, agencias, y empresas de software con su producto en vivo.', 'Any that already sells and that you run: restaurants, clinics, shops, contractors, distributors, firms, agencies, and software companies with a live product.']) }]),
      { q: t(['¿Qué pasa si no me eligen?', 'What if you don’t pick me?']), a: t(['Si llegas a la medición de 30 días, te quedas con tus números, una valuación y 3 mejoras concretas. Si quieres, te decimos cuánto costaría hacerlas.', 'If you reach the 30-day measurement, you keep your numbers, a valuation and 3 concrete fixes. If you like, we’ll quote them.']) },
      { q: t(['¿Quiénes son?', 'Who are you?']), a: t(['Despacho Bonsai, un estudio de ingeniería con IA en la Ciudad de México. Construimos y operamos nuestros propios productos.', 'Despacho Bonsai, an AI engineering studio in Mexico City. We build and run our own products.']) },
    ],
    legal: t([`${name} es un programa de Despacho Bonsai. No es un préstamo ni una oferta de inversión al público: aportamos servicios de tecnología a cambio de una participación, bajo un contrato que revisas antes de firmar.`,
      `${name} is a program of Despacho Bonsai. It is not a loan or a public investment offering: we contribute technology services in exchange for an interest, under an agreement you review before signing.`]),
    og: R ? `/assets/brand/wanted/${market}-${lang}-${R.key}.png` : mx ? '/assets/brand/og-socios-1200x630.png' : '/assets/brand/og-portfolio-1200x630.png',
    kindsH: t(['Según tu negocio', 'For your kind of business']),
    shareL: t(['Mándaselo a un negocio', 'Send this to an owner']), shareDone: t(['¿Conoces otro negocio así? Pásale la convocatoria:', 'Know another owner who should see this? Send it on:']),
    shareText: t([`Mira esto: ${name} pone hasta ${cap} en tecnología en ${PLACES} negocios. El dueño paga $0:`, `${name} puts up to ${cap} of technology into ${PLACES} owner-run businesses. The owner pays $0:`]), shareUrl: share,
  };
}

/** Words the form needs in the browser. {x} are filled there. */
export function formCopy(market: Market, lang: Lang) {
  const L = lang === 'en' ? 1 : 0, t = (p: Pair) => p[L], mx = market === 'mx';
  return {
    step: t(['Paso {n} de 3', 'Step {n} of 3']), next: t(['Siguiente', 'Next']), back: t(['Atrás', 'Back']), send: t(['Enviar aplicación', 'Send application']), sending: t(['Enviando…', 'Sending…']), change: t(['Cambiar', 'Change']), upTo2: t(['Hasta 2.', 'Up to 2.']), optional: t(['Opcional.', 'Optional.']),
    s1: t(['Tu negocio', 'Your business']), s2: t(['Qué te estorba', 'What’s in the way']), s3: t(['¿Cómo te encontramos?', 'How do we reach you?']),
    free: t(['¿A qué te dedicas?', 'What do you do?']), sub: t(['¿Cuál se parece más?', 'Which is closest?']), stage: t(['¿Cuánto lleva abierto?', 'How long has it been open?']), stageTech: t(['¿En qué punto está?', 'Where is it today?']),
    size: t(['¿Cuánto vendes al mes?', 'Monthly sales?']), sizeTech: t(['¿Cuánto entra al mes?', 'Monthly revenue?']), sizeH: t(['Más o menos. Solo lo vemos nosotros.', 'Roughly. Only we see this.']),
    pains: t(['Si resolviéramos una cosa primero, ¿cuál?', 'If we fixed one thing first, what is it?']), know: t(['¿Qué te gustaría saber cada lunes?', 'What would you like to know every Monday?']), keeper: t(['Hoy, ¿quién lleva las cuentas?', 'Who keeps the books today?']),
    name: t(['Tu nombre', 'Your name']), biz: t(['Tu negocio', 'Your business']), bizH: t(['Nombre, página o @instagram.', 'Name, website or @instagram.']), site: t(['Sitio web', 'Website']),
    phone: 'WhatsApp', phoneH: mx ? t(['Opcional. Por si no te llega el correo.', 'Optional. In case our email doesn’t reach you.']) : t(['Opcional.', 'Optional.']), phonePh: mx ? '55 1234 5678' : '(713) 555-0100', phoneErr: t(['Revisa el número.', 'Check the number.']), code: t(['Clave de país', 'Country code']),
    email: t(['Correo', 'Email']), emailH: mx ? t(['Aquí te escribimos en menos de 24 horas.', 'We write to you here within 24 hours.']) : t(['Ahí te llegan tu comprobante y nuestra respuesta.', 'Your receipt and our answer go here.']), emailPh: t(['tu@correo.com', 'you@business.com']), emailErr: t(['Revisa el correo.', 'Check the email address.']),
    consent: t(['Al enviar aceptas la <a href="/privacy">política de privacidad</a>. Aplicar no crea ninguna cuenta ni te compromete.', 'By sending this you accept our <a href="/privacy">privacy policy</a>. Applying creates no account and commits you to nothing.']),
    err: t(['No pudimos enviar tu aplicación. Intenta otra vez, o mándanosla por', 'We couldn’t send your application. Try again, or send it on']), waIntro: t(['Hola, quiero aplicar a', 'Hi, I’d like to apply to']),
    stamp: t(['Aplicación recibida', 'Application received']), doneH: t(['Listo, {name}.', 'Done, {name}.']),
    doneP: mx ? t(['La lee una persona. Te escribimos por correo en menos de 24 horas.', 'A person reads it. We’ll email you within 24 hours.']) : t(['La lee una persona. Te contestamos por correo en un día hábil.', 'A person reads it. We’ll email you within one business day.']),
    num: t(['Folio', 'Number']), rBiz: t(['Negocio', 'Business']), rType: t(['Giro', 'Type']), rFirst: t(['Lo primero', 'Fix first']),
    steps: [t(['Recibida hoy', 'Received today']), t(['La leemos y te contestamos', 'We read it and answer']), t(['Platicamos 20 minutos', 'We talk for 20 minutes']), t(['Medimos 30 días, gratis', 'We measure for 30 days, free'])], mailed: t(['Te mandamos este comprobante a {e}.', 'We sent this receipt to {e}.']),
    // Promise only what a tally does today: sales, reviews and the monthly target. The finance module will change this line.
    tyH: t(['Mientras tanto, ve los números de {biz}', 'Meanwhile, see {biz}’s numbers']), tyP: t(['Con lo que ya nos contaste podemos armar tu tally: cuánto va entrando, qué dicen tus reseñas y cuánto te falta vender este mes. Es gratis y es tuyo.', 'From what you just told us we can build your tally: what’s coming in, what your reviews say and how much you still need to sell this month. It’s free and it’s yours.']),
    tyTiles: [t(['Vendido hoy', 'Sold today']), t(['Tus reseñas', 'Your reviews']), t(['Te falta este mes', 'Left to sell this month'])], tyGo: t(['Crear mi tally', 'Create my tally']), tyNo: t(['Ahora no, gracias', 'Not now, thanks']), tyOpt: t(['Opcional. No cambia nada de tu aplicación.', 'Optional. It changes nothing about your application.']),
    tyLater: t(['Va. Tu comprobante trae el enlace, por si después te dan ganas.', 'Sure. Your receipt has the link, in case you feel like it later.']), tyLaterWa: t(['Va. Si después te dan ganas, pídenos tu enlace por WhatsApp.', 'Sure. If you feel like it later, ask us for your link on WhatsApp.']),
  };
}
