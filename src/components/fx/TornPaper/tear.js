/**
 * Geometría determinista de un borde de papel rasgado (semilla fija → mismo borde).
 *
 * Coordenadas locales de una franja: `t` a lo largo del borde (0…length) y `d` en
 * profundidad, desde el interior del papel (0) hacia fuera. En la franja hay:
 * - `inner`: dónde termina la capa de color (lo que deja ver la máscara);
 * - `outer`: dónde termina la franja blanca de fibra que queda al rasgar;
 * - fibras capilares que salen de la franja (y unas pocas hacia dentro, sobre el color).
 *
 * STRIP / FRAY deben coincidir con `--torn-strip` / `--torn-fray` (tokens.css).
 */

/** Alto (px) de la franja donde ocurre el rasgado, medido hacia dentro del elemento. */
export const STRIP = 18;
/** Margen (px) por fuera del elemento para la franja blanca y los capilares. */
export const FRAY = 8;

/** PRNG mulberry32: rápido y determinista. */
function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Ruido de valor 1D suavizado (interpolación coseno entre nudos cada `step` puntos). */
function smoothNoise(rand, points, step) {
  const knots = Array.from({ length: Math.ceil(points / step) + 2 }, () => rand() * 2 - 1);
  return (i) => {
    const k = i / step;
    const k0 = Math.floor(k);
    const w = (1 - Math.cos((k - k0) * Math.PI)) / 2;
    return knots[k0] * (1 - w) + knots[k0 + 1] * w;
  };
}

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const f = (n) => Math.round(n * 10) / 10;

/**
 * @param {number} seed
 * @param {{ length: number, points: number, unitsPerPx: number }} opts
 *   `unitsPerPx`: unidades de `t` por píxel aproximadas (para que las fibras no se deformen).
 */
export function buildTear(seed, { length, points, unitsPerPx }) {
  const rand = random(seed);
  const wave = smoothNoise(rand, points, Math.max(4, points / 6));
  const teeth = smoothNoise(rand, points, Math.max(2, points / 24));
  const bandNoise = smoothNoise(rand, points, Math.max(3, points / 10));

  const inner = [];
  const outer = [];
  for (let i = 0; i <= points; i += 1) {
    const edge = i === 0 || i === points;
    const t = clamp(
      (length * i) / points + (edge ? 0 : (rand() - 0.5) * (length / points)),
      0,
      length,
    );
    // Ondulación amplia + dientes + ruido fino + mordiscos ocasionales
    let d = 8 + wave(i) * 4 + teeth(i) * 2 + (rand() - 0.5) * 2.2;
    if (rand() < 0.08) d += (rand() < 0.5 ? -1 : 1) * (2 + rand() * 3);
    d = clamp(d, 1.5, 14);
    // Franja blanca de grosor irregular (más ancha donde el papel se desgarró en bisel)
    const w = clamp(3.2 + bandNoise(i) * 2.2 + (rand() - 0.5) * 1.6, 1.2, STRIP + 3 - d);
    inner.push([t, d]);
    outer.push([t, d + w]);
  }

  // Capilares: pelillos curvos desde el borde exterior hacia fuera; ~25 % hacia dentro
  const strong = [];
  const faint = [];
  const count = Math.round(points * 0.7);
  for (let n = 0; n < count; n += 1) {
    const i = Math.floor(rand() * (points + 1));
    const inward = rand() < 0.25;
    const [t, d0] = inward ? inner[i] : outer[i];
    const start = inward ? d0 + rand() * 1.2 : d0 - rand() * 1.5;
    const len = (inward ? 1 + rand() * 2.5 : 1.5 + rand() ** 2 * 6.5) * (inward ? -1 : 1);
    const angle = (rand() - 0.5) * 1.7;
    const dt = Math.sin(angle) * Math.abs(len) * unitsPerPx;
    const dd = Math.cos(angle) * len;
    const bend = (rand() - 0.5) * Math.abs(len) * unitsPerPx * 0.8;
    const fiber = {
      t,
      d: start,
      ct: t + dt / 2 + bend,
      cd: start + dd / 2,
      et: t + dt,
      ed: start + dd,
    };
    (rand() < 0.6 ? strong : faint).push(fiber);
  }

  return { inner, outer, strong, faint, length };
}

/** Convierte coordenadas de franja (t, d) a las de cada lado. */
const MAPS = {
  bottom: { mask: (t, d) => [t, d], overlay: (t, d) => [t, d] },
  right: { mask: (t, d) => [d, t], overlay: (t, d) => [d, t] },
  left: { mask: (t, d) => [STRIP - d, t], overlay: (t, d) => [STRIP + FRAY - d, t] },
};

function polygon(points) {
  return `M${points.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z`;
}

function fibersPath(fibers, map) {
  return fibers
    .map(({ t, d, ct, cd, et, ed }) => {
      const [x, y] = map(t, d);
      const [cx, cy] = map(ct, cd);
      const [ex, ey] = map(et, ed);
      return `M${f(x)} ${f(y)}Q${f(cx)} ${f(cy)} ${f(ex)} ${f(ey)}`;
    })
    .join('');
}

/**
 * Datos listos para pintar un lado rasgado.
 * @param {'bottom'|'left'|'right'} side
 * @param {ReturnType<typeof buildTear>} tear
 */
export function renderSide(side, tear) {
  const { mask, overlay } = MAPS[side];
  const L = tear.length;
  const horizontal = side === 'bottom';

  const colour = [mask(0, 0), ...tear.inner.map(([t, d]) => mask(t, d)), mask(L, 0)];
  const maskBox = horizontal ? `0 0 ${L} ${STRIP}` : `0 0 ${STRIP} ${L}`;
  const maskSvg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${maskBox}" preserveAspectRatio="none">` +
    `<path d="${polygon(colour)}"/></svg>`;

  const band = [
    ...tear.inner.map(([t, d]) => overlay(t, d)),
    ...[...tear.outer].reverse().map(([t, d]) => overlay(t, d)),
  ];

  return {
    side,
    maskUrl: `url("data:image/svg+xml,${encodeURIComponent(maskSvg)}")`,
    viewBox: horizontal ? `0 0 ${L} ${STRIP + FRAY}` : `0 0 ${STRIP + FRAY} ${L}`,
    band: polygon(band),
    strong: fibersPath(tear.strong, overlay),
    faint: fibersPath(tear.faint, overlay),
  };
}

const cache = new Map();

/**
 * Borde(s) rasgado(s) completos para un elemento, cacheados por semilla.
 * @param {'bottom'|'sides'} edges
 * @param {number} seed
 */
export function buildPaper(edges, seed) {
  const key = `${edges}:${seed}`;
  if (cache.has(key)) return cache.get(key);

  let result;
  if (edges === 'sides') {
    const opts = { length: 60, points: 26, unitsPerPx: 1.5 };
    const left = renderSide('left', buildTear(seed, opts));
    const right = renderSide('right', buildTear(seed + 101, opts));
    result = {
      sides: [left, right],
      mask: {
        image: `linear-gradient(#000 0 0), ${left.maskUrl}, ${right.maskUrl}`,
        size: `calc(100% - ${2 * STRIP - 2}px) 100%, ${STRIP}px 100%, ${STRIP}px 100%`,
        position: 'center, left, right',
      },
    };
  } else {
    const bottom = renderSide(
      'bottom',
      buildTear(seed, { length: 1000, points: 140, unitsPerPx: 2.2 }),
    );
    result = {
      sides: [bottom],
      mask: {
        image: `linear-gradient(#000 0 0), ${bottom.maskUrl}`,
        size: `100% calc(100% - ${STRIP - 1}px), 100% ${STRIP}px`,
        position: 'top, bottom',
      },
    };
  }
  cache.set(key, result);
  return result;
}
