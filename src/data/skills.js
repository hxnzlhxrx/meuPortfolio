/**
 * Grupos de habilidades (fuente: CV del autor, 2026-11-25). Título traducible en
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
      { key: 'restApis' },
    ],
  },
  {
    id: 'web',
    tone: 'paper',
    pop: 'red',
    items: [
      'JavaScript (ES6+)',
      'React',
      'Node.js',
      'Express.js',
      { key: 'restApis' },
      'JSON',
      'Git',
      'GitHub',
    ],
  },
  {
    id: 'ux',
    tone: 'ink',
    pop: 'orange',
    items: [
      'Figma',
      'Design Systems',
      { key: 'mobileFirst' },
      { key: 'prototyping' },
      { key: 'accessibility' },
    ],
  },
  {
    id: 'tools',
    tone: 'paper',
    pop: 'purple',
    items: [
      'Android Studio',
      'VS Code',
      'Postman',
      'ADB',
      'Linux',
      'PowerShell',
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
  'Node.js',
  'JavaScript',
  'Firebase',
  'Figma',
  'UX/UI',
];
