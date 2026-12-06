/**
 * Grupos de habilidades (fuente: CV del autor, 2026-11-25; ampliado 2026-12-06 con el stack de
 * sus proyectos y lo que confirmó: análisis de datos, metodologías ágiles, pruebas y CI/CD). Título traducible en
 * `skills.groups.<id>`. `tone` es el fondo y `pop` el color protagonista (ADR-0006).
 *
 * Cada ítem es un nombre propio (tecnología, herramienta: no se traduce) o
 * `{ key }`, que se traduce con `skills.items.<key>` (RNF-05: sin texto visible hardcodeado).
 *
 * @typedef {string | { key: string }} SkillItem
 * @typedef {{ id: string, tone: 'paper' | 'ink' | 'accent' | 'lime' | 'orange' | 'purple', pop: 'red' | 'lime' | 'orange' | 'purple' | 'ink', items: SkillItem[] }} SkillGroup
 */

/** @type {SkillGroup[]} */
export const skillGroups = [
  {
    id: 'mobile',
    tone: 'ink',
    pop: 'lime',
    items: [
      'Kotlin',
      'Jetpack Compose',
      'Android Studio',
      'React Native (CLI / Expo)',
      'Flutter',
      'Rust',
      'Firebase',
      'SQLite',
      'Room',
      'MVVM',
      'Material Design',
      { key: 'restApis' },
    ],
  },
  {
    id: 'web',
    tone: 'paper',
    pop: 'red',
    items: [
      'JavaScript (ES6+)',
      'TypeScript',
      'React',
      'Node.js',
      'Express.js',
      'HTML5',
      'CSS3',
      'Tailwind CSS',
      'Vite',
      'Supabase (PostgreSQL)',
      { key: 'restApis' },
      'JSON',
      { key: 'testing' },
      { key: 'i18n' },
    ],
  },
  {
    id: 'ux',
    tone: 'ink',
    pop: 'orange',
    items: [
      'Figma',
      'Design Systems',
      { key: 'prototyping' },
      { key: 'usability' },
      { key: 'mobileFirst' },
      { key: 'responsive' },
      { key: 'accessibility' },
    ],
  },
  // Confirmado por el autor (2026-12-06): SQL, Excel/Sheets, Power BI y Python (Pandas)
  {
    id: 'data',
    tone: 'ink',
    pop: 'lime',
    items: [
      'SQL',
      'Python (Pandas)',
      'Power BI',
      'Excel / Google Sheets',
      { key: 'dataCleaning' },
      { key: 'dashboards' },
      { key: 'kpis' },
    ],
  },
  // Metodologías confirmadas por el autor (2026-12-06): ágil, CI/CD y despliegues
  {
    id: 'tools',
    tone: 'paper',
    pop: 'purple',
    items: [
      'Git',
      'GitHub',
      { key: 'ciCd' },
      'Vercel',
      'Netlify',
      'GitHub Pages',
      'Postman',
      'VS Code',
      'ADB',
      'Linux',
      'PowerShell',
      { key: 'agile' },
      'Trello',
      'Notion',
    ],
  },
];

/** Lista plana para el marquee decorativo del Hero. */
export const marqueeStack = [
  'Kotlin',
  'Jetpack Compose',
  'React Native',
  'React',
  'TypeScript',
  'Node.js',
  'JavaScript',
  'Firebase',
  'SQL',
  'Power BI',
  'Figma',
  'UX/UI',
];
