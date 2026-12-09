/**
 * Textura procedural de concreto para el tablero (ADR-0006, enmiendas 7 y 8). Determinista:
 * misma semilla → mismos píxeles. Se calcula aquí, píxel a píxel, y se guarda como bitmap
 * (WebP, ver generate.js): el navegador solo decodifica una imagen, no evalúa filtros SVG.
 * (La versión con filtros SVG hacía que cada trozo de pantalla nuevo recalculara ruido,
 * iluminación y desenfoque durante el scroll: tirones en móvil y escritorio.)
 *
 * Dos mosaicos de tamaños no múltiplos que se superponen, así el patrón combinado tarda mucho
 * en repetirse:
 * - MICRO (512 px CSS, calculado a 2× para pantallas densas): microrrelieve iluminado desde
 *   arriba a la izquierda (normales del mapa de alturas) con picado de cráteres, árido claro
 *   (cuarzo) y oscuro (basalto), arena y poros/burbujas de aire con suelo iluminado.
 * - MACRO (1440 px): moteado del cemento, barrido de llana, manchas de humedad y
 *   eflorescencia, chorreados verticales y fisuras capilares ramificadas de ancho variable con
 *   labio de luz, más una red fina de cuarteado.
 *
 * Todo son grises con alfa: el degradado violeta de debajo lo tiñe. Sin costuras: el ruido es
 * periódico en el mosaico, las derivadas se toman con vecinos envueltos y la geometría que
 * cruza un borde se dibuja también al otro lado.
 */

export const MICRO_TILE = 512;
export const MICRO_SCALE = 2;
export const MACRO_TILE = 1440;
/** Presupuesto por archivo WebP (bytes) */
export const TEXTURE_BUDGET = 160 * 1024;

/** PRNG mulberry32 (como splatShape.js / dripShape.js) */
export function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const range = (rnd, min, max) => min + rnd() * (max - min);
/** Aproximación gaussiana (suma de uniformes), media 0 y desviación ~1 */
const gauss = (rnd) => (rnd() + rnd() + rnd() + rnd() - 2) * 1.73;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
/** Paso suave entre e0 y e1 (admite e0 > e1: rampa invertida) */
const smooth = (e0, e1, x) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

/** Desplazamientos con los que hay que repetir una caja para que el mosaico no tenga costuras */
export function wrapOffsets([minX, minY, maxX, maxY], tile) {
  const xs = [0];
  const ys = [0];
  if (minX < 0) xs.push(tile);
  if (maxX > tile) xs.push(-tile);
  if (minY < 0) ys.push(tile);
  if (maxY > tile) ys.push(-tile);
  const out = [];
  for (const x of xs) for (const y of ys) if (x !== 0 || y !== 0) out.push([x, y]);
  return out;
}

function bbox(points) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [x, y] of points) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
  return [minX, minY, maxX, maxY];
}

/* ==========================================================================
   Ruido periódico (Perlin con retícula que se repite en el mosaico)
   ========================================================================== */

const GRADS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [0.7071, 0.7071],
  [-0.7071, 0.7071],
  [0.7071, -0.7071],
  [-0.7071, -0.7071],
];

function makePerlin(seed) {
  const rnd = random(seed);
  const perm = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i -= 1) {
    const j = Math.floor(rnd() * (i + 1));
    [perm[i], perm[j]] = [perm[j], perm[i]];
  }
  const hash = (i, j) => perm[(perm[i & 255] + j) & 255] & 7;
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  /** Ruido en (x, y) con periodo (px, py) celdas; resultado ≈ −0.7…0.7 */
  return (x, y, px, py) => {
    const xf = Math.floor(x);
    const yf = Math.floor(y);
    const fx = x - xf;
    const fy = y - yf;
    const x0 = ((xf % px) + px) % px;
    const y0 = ((yf % py) + py) % py;
    const x1 = (x0 + 1) % px;
    const y1 = (y0 + 1) % py;
    const dot = (gi, dx, dy) => GRADS[gi][0] * dx + GRADS[gi][1] * dy;
    const n00 = dot(hash(x0, y0), fx, fy);
    const n10 = dot(hash(x1, y0), fx - 1, fy);
    const n01 = dot(hash(x0, y1), fx, fy - 1);
    const n11 = dot(hash(x1, y1), fx - 1, fy - 1);
    const u = fade(fx);
    const v = fade(fy);
    return (n00 * (1 - u) + n10 * u) * (1 - v) + (n01 * (1 - u) + n11 * u) * v;
  };
}

/**
 * Campo fBm periódico de `size`×`size` píxeles, normalizado a media 0 y desviación 1 (así los
 * umbrales de cada capa se expresan en desviaciones y no dependen del ruido concreto).
 */
function fbmField(seed, size, cellsX, cellsY, octaves) {
  const noise = makePerlin(seed);
  const out = new Float32Array(size * size);
  let sum = 0;
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let v = 0;
      let amp = 1;
      let fx = cellsX;
      let fy = cellsY;
      for (let o = 0; o < octaves; o += 1) {
        v += amp * noise((x / size) * fx, (y / size) * fy, fx, fy);
        amp *= 0.5;
        fx *= 2;
        fy *= 2;
      }
      out[y * size + x] = v;
      sum += v;
    }
  }
  const mean = sum / out.length;
  let variance = 0;
  for (const v of out) variance += (v - mean) ** 2;
  const std = Math.sqrt(variance / out.length) || 1;
  for (let i = 0; i < out.length; i += 1) out[i] = (out[i] - mean) / std;
  return out;
}

/* ==========================================================================
   Lienzo: luminancia + alfa (sin premultiplicar) y composición "over"
   ========================================================================== */

function createCanvas(size) {
  return { size, lum: new Float32Array(size * size), alpha: new Float32Array(size * size) };
}

/** Pinta en el píxel i un gris `lum` con opacidad `a` encima de lo que haya */
function over(canvas, i, lum, a) {
  if (a <= 0) return;
  const below = canvas.alpha[i];
  const outA = a + below * (1 - a);
  canvas.lum[i] = (lum * a + canvas.lum[i] * below * (1 - a)) / outA;
  canvas.alpha[i] = outA;
}

/**
 * Cobertura antialiasada de polígonos (barrido por líneas con 4 sub-filas por píxel y
 * cobertura horizontal exacta). Cada polígono se repite en los bordes del mosaico.
 */
function coverage(polygons, size, offset = [0, 0]) {
  const mask = new Float32Array(size * size);
  const SUB = 4;
  for (const base of polygons) {
    const moved = base.map(([x, y]) => [x + offset[0], y + offset[1]]);
    for (const [ox, oy] of [[0, 0], ...wrapOffsets(bbox(moved), size)]) {
      const pts = moved.map(([x, y]) => [x + ox, y + oy]);
      const [, minY, , maxY] = bbox(pts);
      const yStart = Math.max(0, Math.floor(minY));
      const yEnd = Math.min(size, Math.ceil(maxY));
      const n = pts.length;
      for (let py = yStart; py < yEnd; py += 1) {
        for (let s = 0; s < SUB; s += 1) {
          const y = py + (s + 0.5) / SUB;
          const xs = [];
          for (let k = 0; k < n; k += 1) {
            const [x1, y1] = pts[k];
            const [x2, y2] = pts[(k + 1) % n];
            if (y1 <= y !== y2 <= y) xs.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
          }
          xs.sort((a, b) => a - b);
          for (let k = 0; k + 1 < xs.length; k += 2) {
            const x0 = Math.max(0, xs[k]);
            const x1 = Math.min(size, xs[k + 1]);
            if (x1 <= x0) continue;
            const i0 = Math.floor(x0);
            const i1 = Math.floor(x1);
            const row = py * size;
            if (i0 === i1) {
              mask[row + i0] += (x1 - x0) / SUB;
            } else {
              mask[row + i0] += (i0 + 1 - x0) / SUB;
              for (let i = i0 + 1; i < i1; i += 1) mask[row + i] += 1 / SUB;
              if (i1 < size) mask[row + i1] += (x1 - i1) / SUB;
            }
          }
        }
      }
    }
  }
  return mask;
}

function paintMask(canvas, mask, lum, opacity) {
  for (let i = 0; i < mask.length; i += 1) {
    if (mask[i] > 0) over(canvas, i, lum, opacity * Math.min(1, mask[i]));
  }
}

/**
 * Color base del tablero (= --pop-night-900 de tokens.css). El mosaico micro se guarda opaco
 * sobre este color: el ruido opaco comprime 3–4 veces mejor que en el canal alfa.
 */
export const BOARD_BASE = [0x1d, 0x18, 0x26];

/**
 * RGBA de 8 bits listo para codificar. Sin `base`: gris en los tres canales con su alfa. Con
 * `base` [r, g, b]: la textura compuesta sobre ese color, opaca.
 */
export function toRGBA(canvas, base) {
  const { lum, alpha } = canvas;
  const out = new Uint8Array(lum.length * 4);
  for (let i = 0; i < lum.length; i += 1) {
    const l = clamp01(lum[i]) * 255;
    const a = clamp01(alpha[i]);
    for (let k = 0; k < 3; k += 1) {
      out[i * 4 + k] = Math.round(base ? base[k] * (1 - a) + l * a : l);
    }
    out[i * 4 + 3] = base ? 255 : Math.round(a * 255);
  }
  return out;
}

/* ==========================================================================
   Geometría: poros y fisuras (en px CSS del mosaico)
   ========================================================================== */

/** Contorno irregular alrededor de un centro: radios con ruido suave + aplastado y giro */
function blobPoints(rnd, [cx, cy], r, n, roughness, squash = 1) {
  const rot = rnd() * Math.PI * 2;
  // Ruido de radio suavizado (media móvil circular) para que no sea una estrella
  const raw = Array.from({ length: n }, () => 1 + (rnd() * 2 - 1) * roughness);
  const radii = raw.map((_, i) => (raw[(i - 1 + n) % n] + 2 * raw[i] + raw[(i + 1) % n]) / 4);
  return radii.map((k, i) => {
    const a = (i / n) * Math.PI * 2;
    const x = Math.cos(a) * r * k;
    const y = Math.sin(a) * r * k * squash;
    return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)];
  });
}

/** Muestreo Poisson-disc toroidal (distancia mínima en el mosaico que se repite) */
function poissonTorus(rnd, tile, count, minDist) {
  const points = [];
  let attempts = 0;
  while (points.length < count && attempts < count * 60) {
    attempts += 1;
    const p = [rnd() * tile, rnd() * tile];
    const ok = points.every(([x, y]) => {
      let dx = Math.abs(x - p[0]);
      let dy = Math.abs(y - p[1]);
      dx = Math.min(dx, tile - dx);
      dy = Math.min(dy, tile - dy);
      return dx * dx + dy * dy >= minDist * minDist;
    });
    if (ok) points.push(p);
  }
  return points;
}

/**
 * Poros: muchos diminutos, algunos medianos y pocos grandes (contornos irregulares). Los que
 * superan 1.7 px llevan suelo iluminado hacia abajo-derecha: la luz viene de arriba-izquierda.
 * Devuelve polígonos agrupados por profundidad (tono) en px del mosaico.
 */
export function buildPores(seed, tile = MICRO_TILE) {
  const rnd = random(seed);
  const centers = poissonTorus(rnd, tile, 170, 13);
  const tiny = [[], []];
  const holes = [[], [], []];
  const floors = [];
  for (const c of centers) {
    // Distribución de potencia: la mayoría muy pequeños
    const r = 0.55 + 3.6 * rnd() ** 3.2;
    const depth = rnd() < 0.5 ? 0 : 1;
    if (r < 1.25) {
      tiny[depth].push(blobPoints(rnd, c, r, 6, 0.25, range(rnd, 0.7, 1)));
      continue;
    }
    const n = 9 + Math.floor(rnd() * 4);
    const pts = blobPoints(rnd, c, r, n, 0.3, range(rnd, 0.62, 1));
    holes[r > 2.6 ? 2 : depth].push(pts);
    if (r > 1.7) {
      const shift = r * 0.22;
      floors.push(
        pts.map(([x, y]) => [c[0] + (x - c[0]) * 0.6 + shift, c[1] + (y - c[1]) * 0.6 + shift]),
      );
    }
  }
  return { tiny, holes, floors };
}

/**
 * Una fisura: paseo aleatorio con inercia (vuelve poco a poco a su rumbo), quiebros
 * ocasionales y micro-zigzag por desplazamiento del punto medio. Devuelve el polígono de
 * ancho variable (se afina en las puntas) y lanza ramas más cortas y finas.
 */
function crack(rnd, out, start, heading, length, width, depth, taperStart) {
  const spine = [start];
  let angle = heading;
  let travelled = 0;
  let [x, y] = start;
  while (travelled < length) {
    const step = range(rnd, 6, 12);
    angle += gauss(rnd) * 0.16 + (heading - angle) * 0.08;
    if (rnd() < 0.045) angle += (rnd() < 0.5 ? -1 : 1) * range(rnd, 0.25, 0.6);
    x += Math.cos(angle) * step;
    y += Math.sin(angle) * step;
    travelled += step;
    spine.push([x, y]);
  }

  // Micro-zigzag: punto medio desplazado en perpendicular
  const fine = [spine[0]];
  for (let i = 1; i < spine.length; i += 1) {
    const [ax, ay] = spine[i - 1];
    const [bx, by] = spine[i];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const k = (rnd() * 2 - 1) * 0.28 * len;
    fine.push([(ax + bx) / 2 + (-(by - ay) / len) * k, (ay + by) / 2 + ((bx - ax) / len) * k]);
    fine.push(spine[i]);
  }

  // Perfil de ancho: afinado en las puntas (en las ramas solo hacia el final) + grumos
  const n = fine.length;
  let lump = 1;
  const widths = fine.map((_, i) => {
    const t = i / (n - 1);
    lump += (rnd() - 0.5) * 0.18;
    lump = Math.min(1.35, Math.max(0.6, lump));
    const taper = taperStart ? Math.sin(Math.PI * t) ** 0.55 : (1 - t) ** 0.75;
    return Math.max(0.22, width * taper * lump);
  });

  const left = [];
  const right = [];
  for (let i = 0; i < n; i += 1) {
    const [px, py] = fine[i];
    const [qx, qy] = fine[Math.min(n - 1, i + 1)];
    const [rx, ry] = fine[Math.max(0, i - 1)];
    const len = Math.hypot(qx - rx, qy - ry) || 1;
    const nx = -(qy - ry) / len;
    const ny = (qx - rx) / len;
    const h = widths[i] / 2;
    left.push([px + nx * h, py + ny * h]);
    right.push([px - nx * h, py - ny * h]);
  }
  out.push({ points: [...left, ...right.reverse()], depth });

  // Ramas
  if (depth < 2) {
    for (let i = 6; i < n - 6; i += 1) {
      if (rnd() < (depth === 0 ? 0.016 : 0.009)) {
        const [ax, ay] = fine[i - 1];
        const [bx, by] = fine[i + 1];
        const dir = Math.atan2(by - ay, bx - ax);
        const side = rnd() < 0.5 ? -1 : 1;
        const remaining = length * (1 - i / n);
        crack(
          rnd,
          out,
          fine[i],
          dir + side * range(rnd, 0.45, 0.95),
          Math.max(30, remaining * range(rnd, 0.25, 0.55)),
          widths[i] * 0.62,
          depth + 1,
          false,
        );
      }
    }
  }
}

/** Fisuras del mosaico macro: 4 sistemas principales con ramas + red fina de cuarteado */
export function buildCracks(seed, tile = MACRO_TILE) {
  const rnd = random(seed);
  const main = [];
  for (let i = 0; i < 4; i += 1) {
    // Repartidas por cuadrantes para que no se amontonen
    const start = [
      ((i % 2) + range(rnd, 0.1, 0.8)) * (tile / 2),
      (Math.floor(i / 2) + range(rnd, 0.1, 0.8)) * (tile / 2),
    ];
    crack(
      rnd,
      main,
      start,
      rnd() * Math.PI * 2,
      range(rnd, 380, 900),
      range(rnd, 1.5, 2.3),
      0,
      true,
    );
  }
  const craze = [];
  for (let i = 0; i < 9; i += 1) {
    crack(
      rnd,
      craze,
      [rnd() * tile, rnd() * tile],
      rnd() * Math.PI * 2,
      range(rnd, 60, 190),
      range(rnd, 0.55, 0.85),
      2,
      true,
    );
  }
  return { main, craze };
}

/** Chorreados: lenguas verticales estrechas que caen y se afinan */
function buildRuns(rnd, tile) {
  const runs = [];
  for (let i = 0; i < 3; i += 1) {
    const x0 = rnd() * tile;
    const y0 = rnd() * tile;
    const len = range(rnd, 180, 420);
    const w = range(rnd, 4, 10);
    const left = [];
    const right = [];
    let x = x0;
    for (let s = 0; s <= 24; s += 1) {
      const t = s / 24;
      x += gauss(rnd) * 0.6;
      const half = (w / 2) * (1 - t) ** 0.6 + 0.4;
      left.push([x - half, y0 + t * len]);
      right.push([x + half, y0 + t * len]);
    }
    runs.push([...left, ...right.reverse()]);
  }
  return runs;
}

const scalePolys = (polys, k) => polys.map((poly) => poly.map(([x, y]) => [x * k, y * k]));

/* ==========================================================================
   MICRO: relieve, árido, arena y poros
   ========================================================================== */

/**
 * @param {{ seed?: number, tile?: number, scale?: number }} [options] `tile` en px CSS;
 *   `scale` = píxeles de imagen por px CSS. Devuelve el lienzo de `tile·scale` px de lado.
 */
export function renderMicro({ seed = 0x5eed, tile = MICRO_TILE, scale = MICRO_SCALE } = {}) {
  const size = tile * scale;
  // Las frecuencias se fijan en px CSS (como el SVG anterior): mismas celdas por mosaico
  const cells = (cssFreq) => Math.max(1, Math.round(tile * cssFreq));
  const canvas = createCanvas(size);

  // 1. Relieve: alturas finas + cráteres anchos (los valles hondos del segundo campo)
  const fine = fbmField(seed + 7, size, cells(0.11), cells(0.11), 4);
  const dents = fbmField(seed + 31, size, cells(0.045), cells(0.045), 3);
  const height = new Float32Array(size * size);
  for (let i = 0; i < height.length; i += 1) {
    height[i] = fine[i] * 0.55 - Math.max(0, -dents[i] - 1) * 1.6;
  }
  // Luz desde arriba a la izquierda (acimut 225°, elevación 48°); pendiente en px CSS
  const el = (48 * Math.PI) / 180;
  const lx = -Math.cos(el) * Math.SQRT1_2;
  const ly = -Math.cos(el) * Math.SQRT1_2;
  const lz = Math.sin(el);
  const slope = 0.55 * scale;
  const shade = new Float32Array(size * size);
  let sum = 0;
  for (let y = 0; y < size; y += 1) {
    const up = ((y - 1 + size) % size) * size;
    const down = ((y + 1) % size) * size;
    for (let x = 0; x < size; x += 1) {
      const left = (x - 1 + size) % size;
      const right = (x + 1) % size;
      const dx = ((height[y * size + right] - height[y * size + left]) / 2) * slope;
      const dy = ((height[down + x] - height[up + x]) / 2) * slope;
      const len = Math.hypot(dx, dy, 1);
      const v = (-dx * lx - dy * ly + lz) / len - lz;
      shade[y * size + x] = v;
      sum += v * v;
    }
  }
  const shadeStd = Math.sqrt(sum / shade.length) || 1;
  for (let i = 0; i < shade.length; i += 1) {
    const z = shade[i] / shadeStd;
    if (z > 0) over(canvas, i, 1, Math.min(0.09, z * 0.034));
    else over(canvas, i, 0, Math.min(0.15, -z * 0.05));
  }

  // 2. Árido: cuarzo claro y basalto oscuro, de borde nítido (umbral estrecho)
  const aggregate = fbmField(seed + 77, size, cells(0.16), cells(0.16), 3);
  for (let i = 0; i < aggregate.length; i += 1) {
    const a = aggregate[i];
    over(canvas, i, 0, 0.2 * smooth(-1.95, -2.1, a));
    over(canvas, i, 0.93, 0.11 * smooth(2.0, 2.15, a));
  }

  // 3. Arena: motas sueltas de ~1 px
  const sand = fbmField(seed + 53, size, cells(0.7), cells(0.7), 1);
  for (let i = 0; i < sand.length; i += 1) {
    const s = sand[i];
    over(canvas, i, 0, 0.26 * smooth(-2.0, -2.35, s));
    over(canvas, i, 1, 0.18 * smooth(2.0, 2.35, s));
  }

  // 4. Poros (con su suelo iluminado)
  const { tiny, holes, floors } = buildPores(seed, tile);
  const groups = [
    [tiny[0], 0, 0.38],
    [tiny[1], 0, 0.55],
    [holes[0], 0, 0.5],
    [holes[1], 0, 0.66],
    [holes[2], 0, 0.78],
    [floors, 1, 0.1],
  ];
  for (const [polys, lum, opacity] of groups) {
    paintMask(canvas, coverage(scalePolys(polys, scale), size), lum, opacity);
  }
  return canvas;
}

/* ==========================================================================
   MACRO: moteado, llana, manchas, chorreados y fisuras
   ========================================================================== */

export function renderMacro({ seed = 0xc0ac, tile = MACRO_TILE } = {}) {
  const size = tile;
  const cells = (cssFreq) => Math.max(1, Math.round(tile * cssFreq));
  const canvas = createCanvas(size);

  // 1. Moteado del cemento (luz y sombra del mismo campo)
  const mottle = fbmField(seed + 5, size, cells(0.0042), cells(0.0042), 5);
  // 2. Barrido de llana: vetas horizontales (frecuencia baja en x, alta en y)
  const trowel = fbmField(seed + 19, size, cells(0.0028), cells(0.05), 3);
  // 3. Manchas de humedad (oscuras) y eflorescencia (claras)
  const damp = fbmField(seed + 23, size, cells(0.0021), cells(0.0021), 4);
  const bloom = fbmField(seed + 41, size, cells(0.0028), cells(0.0028), 4);
  for (let i = 0; i < mottle.length; i += 1) {
    const m = mottle[i];
    if (m > 0) over(canvas, i, 1, Math.min(0.055, m * 0.024));
    else over(canvas, i, 0, Math.min(0.1, -m * 0.042));
    if (trowel[i] < 0) over(canvas, i, 0, Math.min(0.07, -trowel[i] * 0.03));
    over(canvas, i, 0, 0.14 * smooth(0.7, 2.0, damp[i]));
    over(canvas, i, 1, 0.05 * smooth(1.1, 2.3, bloom[i]));
  }

  // 4. Chorreados
  const rnd = random(seed);
  paintMask(canvas, coverage(buildRuns(rnd, size), size), 0, 0.1);

  // 5. Fisuras: labio de luz desplazado hacia abajo-derecha y núcleo oscuro
  const { main, craze } = buildCracks(seed ^ 0x9e37, tile);
  const mainPolys = main.map((c) => c.points);
  const crazePolys = craze.map((c) => c.points);
  paintMask(canvas, coverage(mainPolys, size, [0.9, 0.9]), 1, 0.09);
  paintMask(canvas, coverage(mainPolys, size), 0, 0.62);
  paintMask(canvas, coverage(crazePolys, size, [0.6, 0.6]), 1, 0.05);
  paintMask(canvas, coverage(crazePolys, size), 0, 0.34);
  return canvas;
}
