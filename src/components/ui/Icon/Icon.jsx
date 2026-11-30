/**
 * Íconos propios (ver docs/assets.md §3): trazo grueso de 24×24 en `currentColor`,
 * coherente con el contorno de tinta del cómic. Siempre decorativos: acompañan a un
 * texto visible o a un nombre accesible, por eso llevan `aria-hidden`.
 * Las marcas (LinkedIn, Behance) son monogramas simplificados propios; GitHub usa un
 * glifo genérico de rama de git. Se pueden cambiar por los kits oficiales en F5.
 */
const PATHS = {
  // Categorías de habilidades
  mobile: (
    <>
      <rect x="6.5" y="2" width="11" height="20" rx="2.5" />
      <path d="M10.5 18.5h3" />
    </>
  ),
  web: (
    <>
      <rect x="2.5" y="4" width="19" height="16" rx="2" />
      <path d="M2.5 8.5h19M10 12l-2.5 2.5L10 17M14 12l2.5 2.5L14 17" />
    </>
  ),
  ux: (
    <>
      <path d="M4 3.5l15 6.5-6.5 2-2 6.5z" />
      <path d="M13 13l6 6" />
    </>
  ),
  tools: (
    <path d="M14.5 3.5a5 5 0 0 0-5.6 6.6L3 16l5 5 5.9-5.9a5 5 0 0 0 6.6-5.6l-3 3-3.5-1-1-3.5z" />
  ),
  // Canales de contacto
  phone: (
    <path d="M5.5 3h3.5l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v3.5a2.5 2.5 0 0 1-2.5 2.5A16 16 0 0 1 3 5.5 2.5 2.5 0 0 1 5.5 3z" />
  ),
  email: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="2" />
      <path d="M3 6.5l9 6.5 9-6.5" />
    </>
  ),
  linkedin: (
    <>
      <rect x="2.5" y="2.5" width="19" height="19" rx="3" />
      <path d="M8 11v6M12 17v-6M12 13.5a2.5 2.5 0 0 1 5 0V17" />
      <circle cx="8" cy="7.5" r="0.75" fill="currentColor" />
    </>
  ),
  github: (
    <>
      <circle cx="6.5" cy="5.5" r="2.5" />
      <circle cx="6.5" cy="18.5" r="2.5" />
      <circle cx="17.5" cy="8" r="2.5" />
      <path d="M6.5 8v8M17.5 10.5c0 4-11 2-11 5.5" />
    </>
  ),
  behance: (
    <>
      <path d="M2.5 6h5a3 3 0 0 1 0 6h-5zM2.5 12h5.5a3 3 0 0 1 0 6H2.5z" />
      <path d="M14 14.5h7.5a3.75 3.75 0 1 0-1.1 2.7M15 8h5" />
    </>
  ),
  // UI
  external: (
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  ),
  copy: (
    <>
      <rect x="8.5" y="8.5" width="12" height="12" rx="2" />
      <path d="M15.5 8.5V5A1.5 1.5 0 0 0 14 3.5H5A1.5 1.5 0 0 0 3.5 5v9A1.5 1.5 0 0 0 5 15.5h3.5" />
    </>
  ),
  menu: <path d="M3.5 6h17M3.5 12h17M3.5 18h17" />,
  close: <path d="M5 5l14 14M19 5L5 19" />,
};

/** @typedef {keyof typeof PATHS} IconName */

/**
 * @param {{ name: IconName, size?: number | string, className?: string, strokeWidth?: number }} props
 */
export function Icon({ name, size = 24, className, strokeWidth = 2.5 }) {
  const shape = PATHS[name];
  if (!shape) return null;
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {shape}
    </svg>
  );
}
