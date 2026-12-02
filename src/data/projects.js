/**
 * Proyectos. El primero es el destacado. Los textos traducibles se resuelven con i18n:
 * `projects.items.<id>.{kind,title,description,metric1,metric2}` y el alt de cada captura en
 * `projects.items.<id>.shots.<n>` (1, 2, …).
 *
 * Fuentes (2026-11-30): repos de GitHub, sitios publicados y Behance del autor.
 * - dovela: README + página publicada. Métricas: 2 portales (público + interno) y 8 roles.
 * - concierge: package.json del repo + sitio publicado (EN/PT, "Four Listening Journeys").
 * - checkflow: stack según `app/build.gradle.kts` del repo (Room, ViewModel/LiveData,
 *   RecyclerView, Material; sin Compose ni Firebase). 4 idiomas y modo claro/oscuro según
 *   Behance.
 * - fogo: capturas de Behance (6 pantallas). Prototipo en Figma confirmado por el autor (2026-12-02).
 * - ponto / rewards: CV + legacy. ⚠️ Métricas sin confirmar y sin enlaces (requirements.md §5).
 *
 * Capturas: `src/assets/img/projects/<id>-<n>-<560|1120>.webp` (docs/assets.md §2), en el orden
 * en que se apilan en el CardSwap.
 *
 * @typedef {'web' | 'mobile' | 'platform' | 'design'} ProjectKind
 * @typedef {{ demo?: string, figma?: string, repo?: string, behance?: string }} ProjectLinks
 * @typedef {{ src: string, srcSet: string }} ProjectShot
 * @typedef {{ id: string, kind: ProjectKind, stack: string[], metrics: [string, string], links?: ProjectLinks, shots: ProjectShot[], highlights?: number }} Project
 */

/** @type {Record<string, string>} */
const files = import.meta.glob('../assets/img/projects/*.webp', {
  eager: true,
  import: 'default',
});

/**
 * Capturas de un proyecto, numeradas desde 1, cada una en 560 y 1120 px de ancho.
 *
 * @param {string} id
 * @param {number} count
 * @returns {ProjectShot[]}
 */
function shots(id, count) {
  return Array.from({ length: count }, (_, i) => {
    const base = `../assets/img/projects/${id}-${i + 1}`;
    const small = files[`${base}-560.webp`];
    const large = files[`${base}-1120.webp`];
    if (!small || !large) throw new Error(`Falta la captura ${base}-{560,1120}.webp`);
    return { src: small, srcSet: `${small} 560w, ${large} 1120w` };
  });
}

/** @type {Project[]} */
export const projects = [
  {
    id: 'dovela',
    kind: 'platform',
    stack: ['JavaScript', 'HTML5', 'CSS3', 'Supabase', 'jsPDF', 'SheetJS'],
    metrics: ['2', '8'],
    links: {
      demo: 'https://dovelaseguros.vercel.app/index.html',
      repo: 'https://github.com/hxnzlhxrx/PortalSegurosDovela',
    },
    shots: shots('dovela', 5),
    // Funcionalidades destacadas (README del repo): `projects.items.dovela.highlights.<n>`
    highlights: 6,
  },
  {
    id: 'concierge',
    kind: 'web',
    stack: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS', 'Vitest'],
    metrics: ['2', '4'],
    links: {
      demo: 'https://hospitalitydigitalconcierge.netlify.app/',
      repo: 'https://github.com/hxnzlhxrx/digital-concierge',
    },
    shots: shots('concierge', 3),
  },
  {
    id: 'checkflow',
    kind: 'mobile',
    stack: ['Kotlin', 'Room (SQLite)', 'ViewModel', 'LiveData', 'RecyclerView', 'Material Design'],
    metrics: ['4', '2'],
    links: {
      repo: 'https://github.com/hxnzlhxrx/CheckFlow',
      behance: 'https://www.behance.net/gallery/227232767/checkFlow-%28Android-App%29',
    },
    shots: shots('checkflow', 4),
  },
  {
    id: 'fogo',
    kind: 'design',
    stack: ['Figma', 'UX/UI'],
    metrics: ['6', 'Hi-Fi'],
    links: {
      figma:
        'https://www.figma.com/design/k0mqQnicyFiVndLDCq6VY4/Prototipagem--2da.-Parte----Hansel-Hernandez?node-id=46-678',
      behance: 'https://www.behance.net/gallery/227411343/Prototipo-Hamburgueria-Fogo-Fritas',
    },
    shots: shots('fogo', 2),
  },
  {
    id: 'ponto',
    kind: 'web',
    stack: ['React', 'Node.js', 'REST API', 'SQLite', 'FaceAPI.js'],
    metrics: ['-40%', '98%'],
    shots: [],
  },
  {
    id: 'rewards',
    kind: 'platform',
    stack: ['HTML5', 'CSS3', 'JavaScript', 'LocalStorage'],
    metrics: ['+70%', '100%'],
    shots: [],
  },
];
