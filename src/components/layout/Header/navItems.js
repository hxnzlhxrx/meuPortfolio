/** Enlaces de navegación. Los IDs se mantienen en portugués (compatibles con el legacy). */
export const NAV_ITEMS = [
  { href: '#sobre', key: 'nav.about' },
  { href: '#servicos', key: 'nav.services' },
  { href: '#habilidades', key: 'nav.skills' },
  { href: '#projetos', key: 'nav.projects' },
  { href: '#formacao', key: 'nav.education' },
  { href: '#contato', key: 'nav.contact' },
];

/** Secciones observadas para la nav activa, en orden de lectura (el Hero no tiene enlace). */
export const SECTION_IDS = ['top', ...NAV_ITEMS.map((item) => item.href.slice(1))];
