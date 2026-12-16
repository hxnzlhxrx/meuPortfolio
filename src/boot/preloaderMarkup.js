import { DEVTAG_SILHOUETTE } from './devtagSilhouette.js';

/* Pantalla de carga "water fill": la silueta del DevTag </gishikoDev_> (mismas letras, mismo
   anillo espectral en píldora) se llena de agua mientras carga la app. Este módulo solo arma
   el HTML; vite.config.js lo inyecta en index.html junto con preloader.css, así se pinta con
   el primer byte de la página, antes que el JavaScript. La salida la dirige finishPreloader.js.

   Coordenadas en px del DevTag (0.9rem): la caja de su anillo, de 143 × 33. En pantalla todo
   se escala con --u (preloader.css), así que el logo es la firma del header ampliada.
   Agua: un grupo .boot__level sube (translateY) con la superficie en y = 0; dentro, dos olas
   que se desplazan en sentidos opuestos, la cresta brillante y burbujas, recortado por las
   letras (clipPath, regla nonzero: los contornos de la fuente variable se solapan). */

export const PRELOADER_ID = 'boot-preloader';

const FRONT = { amplitude: 0.85, period: 14 };
const BACK = { amplitude: 1.15, period: 21, lift: 0.9 };
/** Niveles de la animación CSS (fracción llena): se llena hasta HOLD_FAST (fase visible) y
 *  luego avanza despacio hasta HOLD_SLOW mientras carga; el 100 % solo llega cuando la app
 *  está lista. Con movimiento reducido, agua quieta a media altura. */
const HOLD_FAST = 0.85;
const HOLD_SLOW = 0.94;
const REST = 0.58;

const BUBBLE_COUNT = 16;

/** Número compacto para el SVG. */
const fmt = (value) => {
  const text = value.toFixed(2).replace(/\.?0+$/, '');
  return text === '-0' ? '0' : text;
};

/** PRNG determinista (mulberry32): mismas burbujas en cada compilación. */
function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Superficie de una ola (seno aproximado con cuadráticas encadenadas) entre `from` y, como
 * mínimo, `to`. Media en y = −lift; la cresta sube `amplitude`.
 */
export function waveSurface({ amplitude, period, lift = 0 }, from, to) {
  const y = fmt(-lift);
  const half = period / 2;
  let x = from + half;
  let d = `M${fmt(from)} ${y}Q${fmt(from + period / 4)} ${fmt(-lift - 2 * amplitude)} ${fmt(x)} ${y}`;
  while (x < to) {
    x += half;
    d += `T${fmt(x)} ${y}`;
  }
  return { d, end: x };
}

/** Geometría del agua derivada de la silueta: niveles y olas. */
export function waterGeometry(silhouette = DEVTAG_SILHOUETTE) {
  const { width, height, ink } = silhouette;
  // Vacío: hasta la cresta de la ola trasera queda bajo la tinta. Lleno: hasta el valle de la
  // ola delantera queda sobre ella (cresta y valle a ±amplitude de la media).
  const empty = ink.bottom + BACK.lift + BACK.amplitude + 0.3;
  const full = ink.top - FRONT.amplitude - 0.3;
  const level = (fraction) => empty + (full - empty) * fraction;
  const depth = height + (empty - full);
  const front = waveSurface(FRONT, -FRONT.period, width + FRONT.period);
  const back = waveSurface(BACK, -BACK.period, width + BACK.period);
  return {
    levels: {
      empty,
      holdFast: level(HOLD_FAST),
      holdSlow: level(HOLD_SLOW),
      rest: level(REST),
      full,
    },
    depth,
    front: { ...FRONT, from: -FRONT.period, ...front },
    back: { ...BACK, from: -BACK.period, ...back },
  };
}

function bubbles({ ink }) {
  const next = random(0xb0b1e5);
  const span = ink.right - ink.left - 4;
  return Array.from({ length: BUBBLE_COUNT }, (_, index) => {
    // Repartidas a lo ancho con algo de azar, para que siempre haya alguna dentro de una letra
    const x = ink.left + 2 + span * ((index + 0.2 + next() * 0.6) / BUBBLE_COUNT);
    const depth = 7 + next() * 6;
    const rise = -(depth - 1.4 - next() * 1.2);
    const r = 0.28 + next() ** 2 * 0.42;
    const duration = 2.2 + next() * 1.6;
    const delay = -next() * duration;
    const sway = (next() - 0.5) * 1.6;
    return (
      `<circle class="boot__bubble" cx="${fmt(x)}" cy="${fmt(depth)}" r="${fmt(r)}" ` +
      `style="--d:${fmt(duration)}s;--delay:${fmt(delay)}s;--rise:${fmt(rise)}px;--sway:${fmt(sway)}px"/>`
    );
  }).join('');
}

/**
 * HTML de la pantalla de carga. Decorativa (aria-hidden): la página aún no tiene contenido que
 * anunciar y se va en cuanto la app pinta. Sin scripts en línea.
 */
export function preloaderMarkup(silhouette = DEVTAG_SILHOUETTE) {
  const { width, height } = silhouette;
  const { levels, depth, front, back } = waterGeometry(silhouette);
  const glyphs = silhouette.glyphs.join('');
  const vars = [
    `--boot-w:${fmt(width)}`,
    `--boot-h:${fmt(height)}`,
    `--boot-empty:${fmt(levels.empty)}px`,
    `--boot-hold-fast:${fmt(levels.holdFast)}px`,
    `--boot-hold-slow:${fmt(levels.holdSlow)}px`,
    `--boot-rest:${fmt(levels.rest)}px`,
    `--boot-full:${fmt(levels.full)}px`,
    `--boot-front:${fmt(front.period)}px`,
    `--boot-back:${fmt(back.period)}px`,
  ].join(';');
  const bottom = `V${fmt(depth)}H`;

  return [
    `<div id="${PRELOADER_ID}" class="boot" aria-hidden="true">`,
    '<div class="boot__backdrop" data-boot-backdrop></div>',
    `<div class="boot__logo" data-boot-logo style="${vars}">`,
    '<span class="boot__halo"><span class="boot__spin"></span></span>',
    '<span class="boot__ring"><span class="boot__spin"></span></span>',
    '<span class="boot__ripples"></span>',
    `<svg class="boot__letters" viewBox="0 0 ${fmt(width)} ${fmt(height)}" focusable="false">`,
    '<defs>',
    `<path id="boot-glyphs" d="${glyphs}"/>`,
    '<clipPath id="boot-clip" clip-rule="nonzero"><use href="#boot-glyphs"/></clipPath>',
    // Agua con fondo: cian en la superficie, azul y violeta al hundirse (colores del anillo)
    '<linearGradient id="boot-water" gradientUnits="userSpaceOnUse" x1="0" y1="-2" x2="0" y2="16">',
    '<stop offset="0" stop-color="#a5f3fc"/><stop offset=".14" stop-color="#22d3ee"/>',
    '<stop offset=".5" stop-color="#2563eb"/><stop offset="1" stop-color="#6d28d9"/>',
    '</linearGradient>',
    '<linearGradient id="boot-water-back" gradientUnits="userSpaceOnUse" x1="0" y1="-4" x2="0" y2="10">',
    '<stop offset="0" stop-color="#f0abfc"/><stop offset=".3" stop-color="#d946ef"/>',
    '<stop offset="1" stop-color="#7c3aed"/>',
    '</linearGradient>',
    '</defs>',
    '<use class="boot__glass" href="#boot-glyphs"/>',
    '<g clip-path="url(#boot-clip)">',
    '<g class="boot__level" data-boot-level>',
    `<g class="boot__drift--back"><path class="boot__wave--back" d="${back.d}${bottom}${fmt(back.from)}Z"/></g>`,
    '<g class="boot__drift--front">',
    `<path class="boot__wave--front" d="${front.d}${bottom}${fmt(front.from)}Z"/>`,
    `<path class="boot__crest" d="${front.d}"/>`,
    '</g>',
    `<g>${bubbles(silhouette)}</g>`,
    '</g>',
    '</g>',
    '<use class="boot__solid" href="#boot-glyphs"/>',
    '<use class="boot__outline" href="#boot-glyphs"/>',
    '</svg>',
    '</div>',
    '</div>',
  ].join('');
}
