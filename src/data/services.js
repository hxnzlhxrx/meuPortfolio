/**
 * Oferta para clientes (personas y empresas): servicios, proceso de trabajo, motivos y
 * preguntas frecuentes. Todo el texto visible vive en `services.*` y `process.*` de los
 * locales (RNF-05); aquí solo hay IDs, colores de viñeta y la relación con los proyectos.
 *
 * `caseStudy` es el ID de un proyecto de `projects.js`: la tarjeta enlaza a su título
 * (`#proj-<id>`) como prueba real del servicio. Opcionales, para las tarjetas anchas:
 * `includes` (estándares de calidad de cada entrega, `services.items.<id>.includes.<key>`),
 * `proof` (muestra las métricas confirmadas del caso real) y `stripes` (trama de líneas
 * halftone extra en la esquina inferior derecha).
 *
 * @typedef {{ id: 'web' | 'mobile' | 'ux' | 'data', tone: string, pop: string, tags: string[], caseStudy: string, includes?: string[], proof?: boolean, stripes?: boolean }} Service
 */

/** @type {Service[]} */
export const services = [
  {
    id: 'web',
    tone: 'ink',
    pop: 'lime',
    tags: ['landing', 'corporate', 'portal', 'seo', 'multilingual'],
    caseStudy: 'dovela',
    // Tarjeta de 7 columnas junto a la intro: estándares + métricas del caso para llenarla
    includes: ['responsive', 'fast', 'accessible'],
    proof: true,
    stripes: true,
  },
  {
    id: 'mobile',
    tone: 'ink',
    pop: 'orange',
    tags: ['crossPlatform', 'native', 'offline', 'internal'],
    caseStudy: 'checkflow',
  },
  {
    id: 'ux',
    tone: 'purple',
    pop: 'ink',
    tags: ['prototype', 'redesign', 'audit', 'accessibility'],
    caseStudy: 'fogo',
  },
  {
    id: 'data',
    tone: 'ink',
    pop: 'purple',
    tags: ['dashboards', 'sqlPython', 'reports', 'kpis'],
    caseStudy: 'ponto',
  },
];

/** Públicos a los que se dirige la oferta (`services.audience.<id>`). */
export const audiences = ['founders', 'freelancers', 'smallBusiness', 'companies'];

/** Pasos del proceso, en orden (`process.steps.<id>.{title,text,output}`). */
export const processSteps = ['talk', 'proposal', 'build', 'launch'];

/** Motivos para contratar (`process.why.items.<id>.{title,text}`). */
export const reasons = ['oneContact', 'languages', 'people', 'growth'];

/** Preguntas frecuentes (`process.faq.items.<id>.{q,a}`). */
export const faqs = ['cost', 'time', 'abroad', 'start', 'after'];

/**
 * Enlace `mailto:` con asunto y un cuerpo-guía ya escritos: el cliente no parte de una
 * hoja en blanco y el primer email trae lo necesario para responder con una propuesta.
 *
 * @param {string} address Email de destino (sin `mailto:`).
 * @param {string} subject Asunto, ya traducido.
 * @param {string} [body] Cuerpo, ya traducido (admite saltos de línea). Sin él, solo asunto.
 */
export function projectMailto(address, subject, body) {
  const query = `subject=${encodeURIComponent(subject)}`;
  return `mailto:${address}?${body ? `${query}&body=${encodeURIComponent(body)}` : query}`;
}
