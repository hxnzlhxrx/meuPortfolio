/**
 * Geometría determinista de una salpicadura de pintura líquida (viewBox 0 0 240 240).
 *
 * Capas (todas se unen visualmente con el mismo relleno):
 * 1. Charco central con lóbulos suaves (contorno Catmull-Rom → Bézier cúbicas).
 * 2. Brazos viscosos: nacen anchos del charco, se estrechan y terminan en gota.
 * 3. Chorreones: 1–2 brazos largos que caen por gravedad (capa aparte: no rota, siempre hacia abajo).
 * 4. Gotas en lágrima con la punta hacia el centro (salpicadura de impacto).
 * 5. Rocío de motas finas.
 * Más un brillo húmedo (trazo y puntos) para leerse como líquido.
 */

export const SPLAT_VIEWBOX = '0 0 240 240';
const C = 120;
const R = 50;
const LIMIT = 117;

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
const polar = (angle, dist) => [C + Math.cos(angle) * dist, C + Math.sin(angle) * dist];

function circle([cx, cy], r) {
  return `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;
}

/** Contorno cerrado suave que pasa por todos los puntos (Catmull-Rom). */
function smoothClosed(points) {
  const n = points.length;
  let d = `M${pt(points[0])}`;
  for (let i = 0; i < n; i += 1) {
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${pt(c1)} ${pt(c2)} ${pt(p2)}`;
  }
  return `${d}Z`;
}

/** Charco: radio con 2 armónicos de baja frecuencia + ruido, nunca anguloso. */
function pool(rand) {
  const lobes = 4 + Math.floor(rand() * 3);
  const phase1 = rand() * Math.PI * 2;
  const phase2 = rand() * Math.PI * 2;
  const points = [];
  const n = 22;
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2;
    const r =
      R *
      (1 +
        0.14 * Math.sin(a * lobes + phase1) +
        0.07 * Math.sin(a * (lobes + 3) + phase2) +
        (rand() - 0.5) * 0.08);
    points.push(polar(a, r));
  }
  return smoothClosed(points);
}

/**
 * Reguero de pintura: un único contorno suave (sin tallo + bola) que nace ancho del
 * charco, se afina progresivamente, engorda un poco donde se acumula la pintura y
 * acaba en una punta redondeada, como una gota que resbala.
 * @returns {{ d: string, tip: [number, number], drop: number }}
 */
function arm(angle, length, baseWidth, tipWidth, bend, bulb = 0.45) {
  const u = [Math.cos(angle), Math.sin(angle)];
  const n = [-u[1], u[0]];
  const base = R * 0.5;
  const span = length - base;
  const at = (dist, side) => {
    const s = (dist - base) / span;
    const off = side + bend * Math.sin(s * Math.PI * 0.85);
    return [C + u[0] * dist + n[0] * off, C + u[1] * dist + n[1] * off];
  };
  // Semiancho: caída cóncava desde la base + acumulación (bulbo) cerca de la punta
  const half = (s) =>
    baseWidth * (1 - s) ** 1.6 + tipWidth * (1 + bulb * Math.exp(-(((s - 0.86) / 0.09) ** 2)));
  const stations = [0, 0.12, 0.28, 0.46, 0.6, 0.72, 0.8, 0.86];
  const left = stations.map((s) => at(base + s * span, half(s)));
  const right = stations.map((s) => at(base + s * span, -half(s))).reverse();
  // Punta redondeada: semicírculo alrededor del final
  const capR = half(0.95);
  const capC = base + span - capR;
  const cap = [-60, -25, 0, 25, 60].map((deg) => {
    const a = (deg * Math.PI) / 180;
    return at(capC + Math.cos(a) * capR, Math.sin(a) * -capR * -1);
  });
  const outline = [...left, ...cap.slice().reverse(), ...right];
  const tip = at(capC, 0);
  return { d: smoothClosed(outline), tip, drop: capR };
}

/** Gota en lágrima, con la punta apuntando al centro de la salpicadura. */
function teardrop(angle, dist, r, tail) {
  const [cx, cy] = polar(angle, dist);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const rot = ([x, y]) => [cx + x * cos - y * sin, cy + x * sin + y * cos];
  const k = r * tail;
  return (
    `M${pt(rot([-k, 0]))}` +
    `C${pt(rot([-k * 0.45, r * 0.55]))} ${pt(rot([-r * 0.55, r]))} ${pt(rot([0, r]))}` +
    `A${f(r)} ${f(r)} 0 1 0 ${pt(rot([0, -r]))}` +
    `C${pt(rot([-r * 0.55, -r]))} ${pt(rot([-k * 0.45, -r * 0.55]))} ${pt(rot([-k, 0]))}Z`
  );
}

/** Separa los subtrazos ("M…") en piezas para pintarlas como <path> independientes. */
const pieces = (paths) => paths.join('').split(/(?=M)/);

/** @param {number} seed */
function buildSplat(seed) {
  const rand = random(seed);
  const paint = [pool(rand)];
  const runsPaint = [];
  const dropsForShine = [];

  // Brazos repartidos alrededor, con huecos irregulares
  const arms = 6 + Math.floor(rand() * 4);
  const start = rand() * Math.PI * 2;
  for (let i = 0; i < arms; i += 1) {
    const angle = start + (i / arms) * Math.PI * 2 + (rand() - 0.5) * 0.5;
    const length = Math.min(LIMIT - 12, R * (1.15 + rand() * 0.75));
    const thin = rand() < 0.4; // regueros finos y largos vs. lóbulos gruesos
    const shape = arm(
      angle,
      length,
      R * (0.2 + rand() * 0.14),
      R * (thin ? 0.04 + rand() * 0.03 : 0.07 + rand() * 0.05),
      (rand() - 0.5) * 12,
      thin ? 0.3 : 0.15,
    );
    paint.push(shape.d);
    dropsForShine.push(shape);
  }

  // Chorreones por gravedad (hacia abajo: ángulo ~90°)
  const runs = 1 + Math.floor(rand() * 2);
  for (let i = 0; i < runs; i += 1) {
    const angle = Math.PI / 2 + (rand() - 0.5) * 0.7;
    const length = Math.min(LIMIT - 8, R * (1.6 + rand() * 0.6));
    // Chorreón: cuello fino y bulbo marcado donde se acumula la pintura
    runsPaint.push(
      arm(angle, length, R * 0.26, R * (0.05 + rand() * 0.02), (rand() - 0.5) * 4, 0.3).d,
    );
  }

  // Gotas en lágrima: más grandes cerca, más pequeñas lejos
  const drops = 10 + Math.floor(rand() * 6);
  for (let i = 0; i < drops; i += 1) {
    const angle = rand() * Math.PI * 2;
    const dist = R * (1.25 + rand() * 0.95);
    const r = Math.max(1.6, R * 0.13 * (1 - (dist - R * 1.25) / (R * 1.1)) * (0.5 + rand() * 0.7));
    if (dist + r > LIMIT) continue;
    paint.push(teardrop(angle, dist, r, 1.6 + rand() * 1.6));
    if (r > 4.5) dropsForShine.push({ tip: polar(angle, dist), drop: r });
  }

  // Rocío fino
  const specks = 18 + Math.floor(rand() * 10);
  for (let i = 0; i < specks; i += 1) {
    const angle = rand() * Math.PI * 2;
    const dist = R * (1.3 + rand() * 1.0);
    const r = 0.6 + rand() * 1.3;
    if (dist + r < LIMIT) paint.push(circle(polar(angle, dist), r));
  }

  // Brillo húmedo: arco en el charco (luz arriba-izquierda) + punto en gotas grandes
  const shineArc = `M${pt(polar(Math.PI * 1.08, R * 0.62))}Q${pt(polar(Math.PI * 1.25, R * 0.8))} ${pt(polar(Math.PI * 1.42, R * 0.6))}`;
  const shineDots = dropsForShine
    .filter(({ drop }) => drop > 4.5)
    .slice(0, 5)
    .map(({ tip, drop }) => circle([tip[0] - drop * 0.35, tip[1] - drop * 0.35], drop * 0.22))
    .join('');

  return {
    // Cada subtrazo es una pieza independiente: en un único <path> los sentidos de
    // giro opuestos se anulan donde se solapan (regla nonzero) y abren huecos.
    paint: pieces(paint),
    runs: pieces(runsPaint),
    shine: `${shineArc}M${pt(polar(Math.PI * 1.5, R * 0.55))}l1 -0.5`,
    shineDots,
  };
}

/** Variantes disponibles (semilla fija cada una). */
export const SPLAT_SEEDS = { a: 3, b: 11, c: 27 };

const cache = new Map();

/** @param {'a'|'b'|'c'} shape */
export function getSplat(shape) {
  const seed = SPLAT_SEEDS[shape] ?? SPLAT_SEEDS.a;
  if (!cache.has(seed)) cache.set(seed, buildSplat(seed));
  return cache.get(seed);
}
