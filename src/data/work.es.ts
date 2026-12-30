// The ship logs in Spanish (/es/trabajo). Same facts as src/data/work.ts, keyed by slug: change one, change the other.
import { CASES, type Case } from './work';

type Es = Pick<Case, 'kind' | 'answer' | 'problem' | 'bet' | 'shipped' | 'proof' | 'learned'> & Partial<Pick<Case, 'url' | 'card'>>;
const ES: Record<string, Es> = {
  'dineros': {
    kind: 'Producto de datos',
    answer: 'Dineros explica el dinero federal de México en español claro: cuánto recaudó el gobierno, cuánto gastó, en qué, dónde se alejó del presupuesto aprobado y cuánto llega a cada estado, todo con datos oficiales.',
    problem: 'Los datos del presupuesto de México son públicos, pero viven en hojas de cálculo y PDF del gobierno que solo leen los especialistas. Un periodista, una estudiante o quien tiene un negocio y quiere saber a dónde se fue el dinero tiene que volverse analista de presupuesto primero.',
    bet: 'Alguien que no es economista debería poder responder “cuánto entró, cuánto salió y dónde se alejó del plan” en menos de un minuto, y comprobar cada cifra contra su fuente.',
    shipped: [
      'Un proceso que descarga los archivos oficiales (transparencia presupuestaria y estadísticas oportunas de la SHCP, la Ley de Ingresos en el DOF, las listas de los artículos 69 y 69-B del SAT, población del CONAPO), unos 650 MB de datos crudos, y los convierte en archivos JSON pequeños.',
      'Un sitio estático rápido con secciones de ingresos, gasto, estados, fuentes y un glosario en lenguaje sencillo. Cada cifra enlaza al archivo de donde salió, con su fecha y su checksum.',
      'Reglas estrictas: las cifras salen de los datos, nunca de un modelo de lenguaje; los datos del SAT se publican solo agregados, nunca con nombres de personas.',
    ],
    proof: [
      'En vivo en dineros.despachobonsai.com e indexado por Google, con el glosario y las páginas de los estados.',
      'El código y el proceso son públicos en GitHub: cualquiera puede reconstruir cada número.',
      'Las lecturas y los errores se cuentan con nuestra propia analítica (tally), sin cookies.',
    ],
    learned: 'Lo difícil de un producto de datos no es la gráfica. Es decidir qué tres preguntas hace de verdad alguien que no es especialista, y negarse a mostrar lo que no se puede rastrear hasta su fuente.',
  },
  'miyagi-sanchez': {
    kind: 'Marketplace',
    answer: 'Miyagi Sánchez es un marketplace sin comisión para México: cualquiera abre una tienda en minutos describiéndola en una frase, y los compradores le pagan directo a quien vende.',
    problem: 'La mayoría de los vendedores chicos en México vende por WhatsApp, por Instagram o en persona, desde un celular. Nunca han tenido una tienda en línea, y los marketplaces les cobran una comisión que no pueden pagar.',
    bet: 'Si abrir una tienda toma una frase y no cuesta nada, los microcomercios van a publicar su primer producto. Medimos exactamente eso: el primer producto publicado, no los registros.',
    shipped: [
      'Abrir una tienda describiéndola: una frase se convierte en una tienda con nombre, colores, historia y productos de ejemplo, en el celular de quien vende, antes de registrarse.',
      'Pagos directos a quien vende (tarjeta, Mercado Pago, SPEI o efectivo), sin comisión.',
      'Ofertas en lugar de precios fijos, chat con quien vende y condiciones de entrega claras antes de pagar.',
      'Una tienda en todas partes: en el marketplace, en su propio dominio, dentro de su sitio web y legible para los asistentes de compras con IA.',
    ],
    proof: [
      'En producción en miyagisanchez.com.',
      'Más de 1,000 cambios al producto desde junio de 2026, planeados y registrados en un repositorio público: el roadmap, lo que está en vivo y lo que nos enseñó cada lanzamiento.',
      'Cada campaña se juzga por primeros productos publicados, el resultado para el que se pagó.',
    ],
    learned: 'Un día la analítica mostró 80 visitantes. 50 eran nuestro propio navegador de pruebas automáticas. Ahora excluimos navegadores automáticos y tráfico de prueba en todas partes, y un número solo lleva “contra la semana pasada” si la semana pasada ya estábamos contando. Antes de decidir qué construir, comprueba que el número sea real.',
  },
  'golden-frijoles': {
    kind: 'Práctica de producto con IA',
    answer: 'Golden Frijoles es la práctica con la que hacemos nuestro propio trabajo: agentes de IA que planean, construyen, revisan y reportan, con feature flags, pruebas A/B y un reporte de resultados que dice si cada idea valió la pena.',
    problem: 'Los agentes de IA abarataron el código, pero la mayoría de los equipos todavía no puede decir cuáles de las funciones del trimestre pasado movieron un número. Los planes viven en una herramienta, los flags en otra y los resultados en un tablero que nadie conecta con la decisión.',
    bet: 'Poner el plan, el interruptor y la prueba en un solo lugar, junto al código: cada trabajo empieza con el número que debe mover, una meta y una fecha para leerlo, y termina con un veredicto.',
    shipped: [
      'Planear: una idea cruda se vuelve un proyecto con una razón para construirlo, la métrica que debe mover, una meta y una fecha, en Markdown simple dentro del repo.',
      'Lanzar: feature flags y pruebas A/B desde una terminal o un agente, con un SDK y una CLI de código abierto. Primero al 10%, luego a todos, y se apaga en segundos.',
      'Comprobar: eventos, embudos, una North Star con sus métricas de entrada y un reporte de resultados por proyecto contra la meta escrita antes de construir.',
    ],
    proof: [
      'Golden Frijoles se construye con Golden Frijoles: su roadmap, su tablero y su reporte de resultados son públicos en goldenfrijoles.com/hub/golden-frijoles.',
      'Más de 1,800 cambios desde julio de 2026, públicos en GitHub.',
      'La prueba A/B de la página de inicio en inglés de este sitio corre ahí.',
    ],
    learned: 'Escribir la meta antes de construir es todo el truco. Una vez escrita, “ya se lanzó” deja de ser la línea final y su lugar lo toma “funcionó, no funcionó o todavía no”.',
  },
  'tally': {
    kind: 'Analítica y monitoreo',
    answer: 'tally es nuestra propia herramienta de analítica y monitoreo: visitas, Core Web Vitals, errores, disponibilidad y resultados de campañas de cada producto que operamos, sin cookies y sin guardar direcciones IP.',
    problem: 'Cada producto tenía su propia analítica, su propio monitoreo y su propia idea de lo que es un visitante. Nadie podía comparar productos, y nadie podía decir si una campaña se pagó sola con el resultado para el que se compró.',
    bet: 'Un solo libro de cuentas honesto para todos los productos: las mismas definiciones en todas partes, y cada campaña, pagada u orgánica, juzgada por el resultado que debía producir.',
    shipped: [
      'Un script pequeño para cada sitio (visitas, Web Vitals, errores de JavaScript) y una API para los números del servidor, guardados en ClickHouse.',
      'Revisa cada sitio una vez por minuto, con una cuadrícula de 90 días y el historial de caídas.',
      'Un libro de campañas: el gasto llega de Meta y LinkedIn, lo orgánico se reconoce por sus enlaces, y cada una muestra su costo por resultado contra una meta fijada antes de lanzar.',
      'Conteo honesto: los navegadores automáticos, los de prueba en la nube y las campañas de prueba nunca cuentan.',
    ],
    proof: [
      'Corre hoy en una docena de nuestros proyectos, incluido este sitio.',
      'Construido y lanzado en más o menos una semana, a finales de noviembre de 2026.',
    ],
    learned: 'La pregunta útil no es “cuántos visitantes”. Es “lo que pagamos, en dinero o en tiempo, ¿produjo el resultado para el que lo pagamos?”. Arma el libro de cuentas alrededor de eso y la mayoría de los tableros sobra.',
  },
  'panfleto': {
    kind: 'Producto de noticias',
    answer: 'Panfleto es un periódico digital diario para México: una portada editorial hecha con las noticias de las últimas 24 horas, el CMS donde trabaja la redacción y un lector donde cualquiera arma su propia edición con las fuentes que elige.',
    problem: 'Seguir las noticias en México son una docena de pestañas, un feed que decide por ti y anuncios entre cada párrafo. Las fuentes son buenas; leerlas no lo es.',
    bet: 'Una portada que muestra lo que varios medios coinciden en que es noticia, y un lector que es tuyo: tus fuentes, en el orden en que pasaron, sin algoritmo y sin anuncios.',
    shipped: [
      'El periódico: la Edición Panfleto, las historias de las últimas 24 horas de fuentes que verifica la redacción, con las que publicaron varios medios hasta arriba y una línea que explica por qué está cada una.',
      'La redacción: un CMS en Payload con roles, invitaciones al equipo, avisos de asignación, vista previa de borradores y almacenamiento de medios, para publicar sin tocar código.',
      'El lector: una versión alojada del Miniflux de código abierto que acomoda los feeds nuevos por sección, deja fuera las publicaciones patrocinadas, trae el artículo completo, muestra los comentarios de Hacker News ahí mismo y empieza cada cuenta con 16 feeds seleccionados.',
      'Un servidor MCP que lleva tus feeds a cualquier asistente de IA.',
    ],
    proof: [
      'En vivo en panfleto.com.mx, actualizado al minuto.',
      'La app editorial y el lector son públicos en GitHub.',
      'El lector corre en un solo servidor ARM pequeño, con respaldo de la base de datos cada noche.',
    ],
    learned: 'Limpiar un artículo es trabajo de cada medio. Cada regla que quita elementos de la página lleva una prueba con un artículo real donde esas mismas palabras sí son contenido; si no, termina borrando la noticia.',
  },
  'horrorificoh': {
    kind: 'Juego de terror en el navegador',
    answer: 'Horrorific-oh! hace terror que vive en internet: un fondo de inversión familiar y sus diez startups, cada una un sitio que parece un producto real hasta que te registras, más un modo historia. Gratis en el navegador, en inglés y español.',
    problem: 'Ya vivimos dentro de landing pages, tableros y pantallas de pago. Los juegos de terror casi nunca lo usan: te piden descargar algo y entrar a otro mundo, en vez de voltear el que usas todos los días.',
    bet: 'Si los primeros diez minutos son simplemente un buen producto, el giro pega más fuerte. Cada empresa copia el lenguaje de diseño de una categoría de startups (nunca el de una empresa real), y luego el producto empieza a querer algo.',
    shipped: [
      'Mere Capital, Fondo I: un fondo fundado en 1897 y diez empresas (seguros, citas, investigación médica, predicciones y más), cada una con su historia, sus acertijos y sus finales.',
      'Hale & Heirs, un modo historia que se juega del otro lado del vidrio.',
      'Una sola credencial para todas las empresas con solo un nombre, el correo es opcional, y el avance guardado te sigue.',
      'Seguridad desde el diseño: Escape dos veces para salir en cualquier momento, un modo calma, y cámara, micrófono y notificaciones solo si los activas, con un camino completo sin ellos.',
    ],
    proof: [
      'En vivo en horrorificoh.com, con el juego en mere.horrorificoh.com.',
      'El inglés y el español de México salen juntos, en cada empresa y cada pantalla.',
    ],
    learned: 'Empresas falsas que parecen reales pueden leerse como phishing. Por eso las partes abiertas a los buscadores se eligen una por una, y cada pantalla lleva el enlace a la credencial del juego y el cambio de idioma.',
  },
  'battle-for-la-roma': {
    kind: 'Juego de estrategia',
    url: 'https://battle-for-la-roma.pages.dev/',
    card: '/assets/work/battle-for-la-roma-card-es.jpg',
    answer: 'Battle for La Roma es un juego gratis de estrategia en tiempo real sobre la gentrificación, en una Ciudad de México ficticia y satírica: junta recursos, levanta tu base, sube cuatro edades y pelea por la colonia. Se juega en Android, iPhone, navegador y macOS, en español y en inglés.',
    problem: 'La estrategia en tiempo real clásica tiene un público fiel y casi ningún juego nuevo en un lugar que reconozca. En el celular es peor: botones chiquitos, partidas largas y una pantalla llena de paneles. La Ciudad de México, con sus rentas, sus azoteas y la gente que llega de cada estado, era un mapa que nadie había hecho.',
    bet: 'La profundidad de un RTS clásico con personajes, bandos y escenario originales, hecho en un motor de código abierto y lanzado primero al navegador, para que cualquiera juegue desde un enlace. Si una partida cabe en cinco minutos y en dos pulgares, cabe en el día.',
    shipped: [
      'Ocho mapas. Tres salen de calles reales: la Glorieta de Insurgentes, el Estadio Universitario y el Castillo de Chapultepec.',
      'Una campaña en cuatro actos, del cuarto de azotea al rooftop, con un desarrollador inmobiliario como jefe final.',
      'Partidas cortas de unos cinco minutos, controles táctiles pensados para el celular, una app para Android y una versión para iPhone que se instala desde el navegador y abre sin internet.',
      'Salas privadas en línea con un código, uno contra uno o dos contra dos. Sin cuentas.',
      'Una pelea al día, igual para todo el mundo, y una tabla donde nuestro servidor vuelve a jugar cada partida antes de dar puntos.',
      'La ciudad como regla y no como fondo: la renta sube con cada edad, la lluvia de las cinco acorta los ataques a distancia y un apagón le quita la mitad del daño a quien pelea con laptop.',
    ],
    proof: [
      'Se puede jugar hoy, gratis: en el navegador, en la app para Android y en macOS.',
      'El código es público en GitHub, con más de 800 cambios desde octubre de 2026.',
      'Más de 90 pruebas automáticas del juego, y una computadora que juega bando contra bando para revisar que ninguno gane por default.',
      'Las versiones públicas mandan estadísticas anónimas de juego desde el 13 de diciembre. Es muy pronto para un número que podamos defender, así que aquí no hay uno.',
    ],
    learned: 'Todas las pruebas pasaban, y entonces dos amigos quisieron terminar una partida. Una orden llegó tarde y sacó a uno de los dos; otra noche, el juego se fue haciendo lento conforme se llenaba la calle. Las dos cosas quedaron en menos de un día, y ninguna habría salido en una prueba que se nos hubiera ocurrido escribir. Antes de agregar una función, mira a alguien intentar terminar lo que ya tienes.',
  },
};

/** The ship logs in `lang`. A product without its Spanish text fails the build. */
export const casesIn = (lang: 'en' | 'es'): Case[] => lang === 'en' ? CASES : CASES.map(c => {
  if (!ES[c.slug]) throw new Error(`No Spanish ship log for ${c.slug}: add it to src/data/work.es.ts`);
  return { ...c, ...ES[c.slug] };
});
