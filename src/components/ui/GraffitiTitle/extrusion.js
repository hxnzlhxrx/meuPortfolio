/** Profundidad de extrusión (número de capas) por tamaño. */
export const DEPTH = { xl: 10, l: 7, m: 5, s: 3 };

/** Desplazamiento por capa, en em, para que la extrusión escale con la fuente. */
const STEP_EM = 0.0125;

/**
 * Construye el `text-shadow` apilado que da volumen a las letras:
 * N capas de extrusión + 2 de contorno de tinta + 1 sombra de color desplazada.
 * @param {number} depth
 * @returns {string}
 */
export function buildExtrusion(depth) {
  const at = (n) => `${(n * STEP_EM).toFixed(4)}em`;
  const layers = [];
  for (let i = 1; i <= depth; i += 1) {
    layers.push(`${at(i)} ${at(i)} 0 var(--title-extrude)`);
  }
  layers.push(
    `${at(depth + 1)} ${at(depth + 1)} 0 var(--color-ink)`,
    `${at(depth + 2)} ${at(depth + 2)} 0 var(--color-ink)`,
    `${at(depth + 6)} ${at(depth + 6)} 0 var(--title-drop)`,
  );
  return layers.join(', ');
}
