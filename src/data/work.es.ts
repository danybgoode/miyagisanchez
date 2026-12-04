// The ship logs in Spanish (/es/trabajo). Same facts as src/data/work.ts, keyed by slug: change one, change the other.
import { CASES, type Case } from './work';

type Es = Pick<Case, 'kind' | 'answer' | 'problem' | 'bet' | 'shipped' | 'proof' | 'learned'>;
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
};

/** The four ship logs in `lang`. A product without its Spanish text fails the build. */
export const casesIn = (lang: 'en' | 'es'): Case[] => lang === 'en' ? CASES : CASES.map(c => {
  if (!ES[c.slug]) throw new Error(`No Spanish ship log for ${c.slug}: add it to src/data/work.es.ts`);
  return { ...c, ...ES[c.slug] };
});
