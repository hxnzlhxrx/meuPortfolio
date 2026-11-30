/**
 * Geometría determinista de pintura goteando desde el borde superior de una viñeta
 * (viewBox 0 0 1000 120; se usa con `preserveAspectRatio="xMidYMin slice"` para que
 * las gotas nunca se deformen al cambiar el ancho de la viñeta).
 *
 * - Franja superior con borde inferior casi plano (pintura detenida en un borde).
 * - Chorreones de spray: unión cóncava corta con la franja, chorro grueso de ancho
 *   casi constante y punta redondeada que engorda como mucho un 15 % (nunca una
 *   cabeza más ancha que el chorro). Más pintura → más largo; algunos apenas caen.
 * Cada pieza se devuelve por separado (se pintan como <path> independientes).
 */

export const DRIP_VIEWBOX = '0 0 1000 120';
const WIDTH = 1000;
const MAX_Y = 116;

function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n) => Math.round(n * 10) / 10;
const pt = ([x, y]) => `${f(x)} ${f(y)}`;

/** Curva suave abierta por los puntos (Catmull-Rom → Bézier). */
function smoothOpen(points) {
  let d = `M${pt(points[0])}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${pt(c1)} ${pt(c2)} ${pt(p2)}`;
  }
  return d;
}

/** Borde inferior de la franja: casi plano, como pintura detenida en un borde. */
function bandEdge(rand) {
  const p1 = rand() * Math.PI * 2;
  const p2 = rand() * Math.PI * 2;
  return (x) =>
    12 +
    1.2 * Math.sin((x / WIDTH) * Math.PI * 5 + p1) +
    0.5 * Math.sin((x / WIDTH) * Math.PI * 17 + p2);
}

/**
 * Chorreón de pintura de spray: unión cóncava corta con la franja, chorro grueso que
 * deriva un poco al caer y punta redondeada apenas más ancha que el chorro.
 * @param {number} x Centro en la franja.
 * @param {number} top Borde inferior de la franja en x.
 * @param {number} length Largo desde la franja hasta la punta.
 * @param {number} w Semiancho del chorro.
 * @param {number} sag Semiancho extra del descuelgue en la unión con la franja.
 * @param {() => number} rand
 * @returns {string}
 */
function drip(x, top, length, w, sag, rand) {
  const wobble = (rand() - 0.5) * 6;
  const phase = rand() * Math.PI;
  const cx = (s) => x + wobble * Math.sin(s * Math.PI * 0.8 + phase) * s;
  // Semiancho: unión cóncava que se cierra en el primer 20 %, chorro casi constante
  // (−8 %) y engorde gradual de la punta en el último 30 % (máx. +15 %)
  const drop = w * 1.15;
  const thread = (s) => w * (1 - 0.08 * s) + sag * Math.max(0, 1 - s / 0.2) ** 2.4;
  const half = (s) => {
    const k = Math.max(0, (s - 0.7) / 0.3);
    return thread(s) + (drop - thread(s)) * k ** 1.6;
  };
  const runY = (s) => top - 4 + s * (length - drop + 4);

  const stations = [0, 0.03, 0.07, 0.12, 0.18, 0.26, 0.4, 0.55, 0.68, 0.78, 0.86, 0.93, 1];
  const left = stations.map((st) => [cx(st) - half(st), runY(st)]);
  const right = stations.map((st) => [cx(st) + half(st), runY(st)]).reverse();
  const endX = cx(1);
  const endY = runY(1);
  // Fondo de la gota: semicírculo completo
  const cap = [150, 120, 90, 60, 30].map((deg) => {
    const a = (deg * Math.PI) / 180;
    return [endX + Math.cos(a) * drop, endY + Math.sin(a) * drop];
  });
  return `${smoothOpen([...left, ...cap, ...right])}Z`;
}

/** @param {number} seed */
function buildDrips(seed) {
  const rand = random(seed);
  const edge = bandEdge(rand);

  // Franja: borde superior recto (el de la viñeta) e inferior ondulado
  const edgePoints = [];
  for (let x = WIDTH; x >= 0; x -= 25) edgePoints.push([x, edge(x)]);
  const band = `M0 0H${WIDTH}V${f(edge(WIDTH))}${smoothOpen(edgePoints).replace(/^M[^C]*/, '')}Z`;

  const pieces = [band];
  let x = 14 + rand() * 30;
  while (x < WIDTH - 20) {
    const top = edge(x);
    const w = 3 + rand() * 2.6; // chorros gruesos: 6–11 unidades de ancho
    const sag = 2.5 + rand() * 3; // unión corta: la franja se mantiene plana
    // Física: más pintura (hilo más grueso) → llega más lejos; 1 de cada 4 apenas cae
    let length = rand() < 0.25 ? 6 + rand() * 6 : 14 + (w / 5.6) * (10 + rand() ** 0.8 * 36);
    length = Math.min(length, MAX_Y - top - 2);
    pieces.push(drip(x, top, length, w, sag, rand));
    x += w * 2 + sag * 2 + 12 + rand() * 60;
  }

  return { pieces };
}

export const DRIP_SEEDS = { a: 5, b: 9 };
const cache = new Map();

/** @param {'a'|'b'} shape */
export function getDrip(shape) {
  const seed = DRIP_SEEDS[shape] ?? DRIP_SEEDS.a;
  if (!cache.has(seed)) cache.set(seed, buildDrips(seed));
  return cache.get(seed);
}
