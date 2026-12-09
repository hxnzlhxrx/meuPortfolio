/**
 * Textura procedural de concreto para el tablero (ADR-0006, enmienda 2). Determinista: misma
 * semilla → mismo SVG. Genera dos mosaicos de tamaños no múltiplos que se superponen en el
 * fondo del body, así el patrón combinado tarda mucho en repetirse:
 *
 * - MICRO (512 px): microrrelieve iluminado (feDiffuseLighting sobre un mapa de alturas),
 *   árido fino y grueso (motas claras de cuarzo y oscuras de basalto) y poros/burbujas de
 *   aire ("bugholes") con suelo iluminado.
 * - MACRO (1440 px): moteado del cemento, barrido de llana, manchas de humedad y
 *   eflorescencia, chorreados verticales y fisuras capilares ramificadas de ancho variable
 *   con labio de luz.
 *
 * Todo es gris/negro/blanco con alfa: el degradado violeta de debajo lo tiñe. Los filtros los
 * rasteriza el navegador una sola vez por mosaico (imagen de fondo, no filtro en vivo). Las
 * operaciones con vecindad (iluminación, desplazamiento) trabajan sobre el ruido repetido con
 * feTile en una región más grande que el mosaico para que no aparezcan costuras, y toda
 * primitiva vectorial que cruza un borde se repite al otro lado.
 */

export const MICRO_TILE = 512;
export const MACRO_TILE = 1440;
/** Presupuesto por archivo (bytes sin comprimir) */
export const TEXTURE_BUDGET = 32 * 1024; /* ~10 KB con gzip */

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

const f = (n) => {
  const v = Math.round(n * 10) / 10;
  return Object.is(v, -0) ? '0' : String(v);
};
const range = (rnd, min, max) => min + rnd() * (max - min);
/** Aproximación gaussiana (suma de uniformes), media 0 y desviación ~1 */
const gauss = (rnd) => (rnd() + rnd() + rnd() + rnd() - 2) * 1.73;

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
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
  return [minX, minY, maxX, maxY];
}

/** Polígono cerrado en coordenadas relativas (más corto que absolutas) */
function polygonPath(points) {
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  let [px, py] = [Math.round(points[0][0] * 10) / 10, Math.round(points[0][1] * 10) / 10];
  let rel = '';
  for (let i = 1; i < points.length; i += 1) {
    const x = Math.round(points[i][0] * 10) / 10;
    const y = Math.round(points[i][1] * 10) / 10;
    const dx = f(x - px);
    const dy = f(y - py);
    if (dx === '0' && dy === '0') continue;
    rel += `${dx} ${dy} `;
    px = x;
    py = y;
  }
  return `${d}l${rel.trim()}Z`.replace(/ -/g, '-');
}

/** Contorno suave cerrado (Catmull-Rom → Bézier cúbicas) */
function smoothClosed(points) {
  const n = points.length;
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  for (let i = 0; i < n; i += 1) {
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return `${d}Z`;
}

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

/* ==========================================================================
   MICRO: relieve, árido y poros (mosaico 512 px)
   ========================================================================== */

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
 * Poros: muchos diminutos (puntos), algunos medianos y pocos grandes (polígonos irregulares
 * con suelo iluminado hacia abajo-derecha: la luz viene de arriba-izquierda, como el relieve).
 */
export function buildPores(seed, tile = MICRO_TILE) {
  const rnd = random(seed);
  const centers = poissonTorus(rnd, tile, 170, 13);
  const tiny = { 0: [], 1: [] };
  const holes = { 0: [], 1: [], 2: [] };
  const floors = [];
  for (const c of centers) {
    // Distribución de potencia: la mayoría muy pequeños
    const r = 0.55 + 3.6 * rnd() ** 3.2;
    const depth = rnd() < 0.5 ? 0 : 1;
    if (r < 1.25) {
      const pts = blobPoints(rnd, c, r, 6, 0.25, range(rnd, 0.7, 1));
      for (const [ox, oy] of [[0, 0], ...wrapOffsets(bbox(pts), tile)]) {
        tiny[depth].push(polygonPath(pts.map(([x, y]) => [x + ox, y + oy])));
      }
      continue;
    }
    const n = 9 + Math.floor(rnd() * 4);
    const pts = blobPoints(rnd, c, r, n, 0.3, range(rnd, 0.62, 1));
    // Suelo iluminado: el mismo contorno, encogido y desplazado hacia la luz reflejada
    const shift = r * 0.22;
    const floor = pts.map(([x, y]) => [
      c[0] + (x - c[0]) * 0.6 + shift,
      c[1] + (y - c[1]) * 0.6 + shift,
    ]);
    const tone = r > 2.6 ? 2 : depth;
    for (const [ox, oy] of [[0, 0], ...wrapOffsets(bbox(pts), tile)]) {
      holes[tone].push(polygonPath(pts.map(([x, y]) => [x + ox, y + oy])));
      if (r > 1.7) floors.push(polygonPath(floor.map(([x, y]) => [x + ox, y + oy])));
    }
  }
  return { tiny, holes, floors };
}

export function buildMicroSvg(seed = 0x5eed) {
  const T = MICRO_TILE;
  const pad = 24;
  const { tiny, holes, floors } = buildPores(seed);
  const region = `x="${-pad}" y="${-pad}" width="${T + 2 * pad}" height="${T + 2 * pad}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"`;
  const noise = (id, type, freq, oct, s) =>
    `<feTurbulence x="0" y="0" width="${T}" height="${T}" type="${type}" baseFrequency="${freq}" numOctaves="${oct}" seed="${s}" stitchTiles="stitch" result="${id}"/>`;
  const join = (list) => list.join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${T}" height="${T}" viewBox="0 0 ${T} ${T}">
<!-- Concreto (micro): textura propia generada por scripts/textures/concreteTexture.js
     (npm run textures, semilla ${seed}). No editar a mano. Grises con alfa: el tablero
     violeta de debajo la tiñe. Mosaico de ${T} px sin costuras. -->
<defs>
<filter id="relief" ${region}>
${noise('h', 'fractalNoise', '0.085', 4, 7)}
<feTile in="h" result="ht"/>
<feDiffuseLighting in="ht" surfaceScale="2.4" diffuseConstant="1" lighting-color="#fff" result="lit"><feDistantLight azimuth="225" elevation="48"/></feDiffuseLighting>
<feColorMatrix in="lit" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0.55 0 0 0 -0.43" result="hi"/>
<feColorMatrix in="lit" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -0.75 0 0 0 0.5" result="lo"/>
<feMerge><feMergeNode in="lo"/><feMergeNode in="hi"/></feMerge>
</filter>
<filter id="pits" ${region}>
${noise('p', 'fractalNoise', '0.045', 3, 31)}
<feTile in="p" result="pt"/>
<feDiffuseLighting in="pt" surfaceScale="-5" diffuseConstant="1" lighting-color="#fff" result="lit"><feDistantLight azimuth="225" elevation="40"/></feDiffuseLighting>
<feColorMatrix in="lit" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -0.5 0 0 0 0.3"/>
</filter>
<filter id="sandLight" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
${noise('n', 'fractalNoise', '0.72', 2, 53)}
<feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 3.6 0 0 0 -2.38"/>
</filter>
<filter id="sandDark" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
${noise('n', 'fractalNoise', '0.9', 2, 61)}
<feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -4.2 0 0 0 1.42"/>
</filter>
<filter id="aggregate" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
${noise('a', 'fractalNoise', '0.16', 3, 77)}
<feColorMatrix in="a" values="0 0 0 0 0.93 0 0 0 0 0.92 0 0 0 0 0.95 9 0 0 0 -6.1" result="stoneMask"/>
<feComponentTransfer in="stoneMask" result="stone"><feFuncA type="linear" slope="0.13"/></feComponentTransfer>
<feColorMatrix in="a" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -9 0 0 2.75" result="basaltMask"/>
<feComponentTransfer in="basaltMask" result="basalt"><feFuncA type="linear" slope="0.2"/></feComponentTransfer>
<feMerge><feMergeNode in="basalt"/><feMergeNode in="stone"/></feMerge>
</filter>
</defs>
<rect width="${T}" height="${T}" filter="url(#relief)"/>
<rect width="${T}" height="${T}" filter="url(#pits)"/>
<rect width="${T}" height="${T}" filter="url(#aggregate)"/>
<rect width="${T}" height="${T}" filter="url(#sandDark)" opacity=".5"/>
<rect width="${T}" height="${T}" filter="url(#sandLight)" opacity=".55"/>
<g fill="#000">
<path fill-opacity=".38" d="${join(tiny[0])}"/>
<path fill-opacity=".55" d="${join(tiny[1])}"/>
<path fill-opacity=".5" d="${join(holes[0])}"/>
<path fill-opacity=".66" d="${join(holes[1])}"/>
<path fill-opacity=".78" d="${join(holes[2])}"/>
</g>
<path fill="#fff" fill-opacity=".1" d="${join(floors)}"/>
</svg>
`;
}

/* ==========================================================================
   MACRO: moteado, llana, manchas, chorreados y fisuras (mosaico 1440 px)
   ========================================================================== */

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
  const poly = [...left, ...right.reverse()];
  out.push({ d: polygonPath(poly), box: bbox(poly), depth });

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

/** Fisuras del mosaico macro: 4 sistemas principales + red fina de cuarteado */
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

/** Manchas de humedad (oscuras) y eflorescencia (claras): contornos suaves irregulares */
function buildStains(rnd, tile) {
  const dark = [];
  const light = [];
  for (let i = 0; i < 4; i += 1) {
    const c = [rnd() * tile, rnd() * tile];
    const r = range(rnd, 90, 230);
    const pts = blobPoints(rnd, c, r, 14, 0.38, range(rnd, 0.55, 1));
    (i < 3 ? dark : light).push({ d: smoothClosed(pts), box: bbox(pts) });
  }
  // Chorreados: lenguas verticales estrechas que caen y se afinan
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
    const poly = [...left, ...right.reverse()];
    runs.push({ d: polygonPath(poly), box: bbox(poly) });
  }
  return { dark, light, runs };
}

/** Grupo de <path> con la geometría y sus copias desplazadas en los bordes del mosaico */
function tiled(items, tile, idPrefix) {
  const defs = [];
  const uses = [];
  items.forEach((item, i) => {
    const id = `${idPrefix}${i}`;
    defs.push(`<path id="${id}" d="${item.d}"/>`);
    uses.push(`<use href="#${id}"/>`);
    for (const [ox, oy] of wrapOffsets(item.box, tile)) {
      uses.push(`<use href="#${id}" x="${ox}" y="${oy}"/>`);
    }
  });
  return { defs: defs.join('\n'), uses: uses.join('') };
}

export function buildMacroSvg(seed = 0xc0ac) {
  const T = MACRO_TILE;
  const pad = 112;
  const rnd = random(seed);
  const { main, craze } = buildCracks(seed ^ 0x9e37);
  const stains = buildStains(rnd, T);
  const mainCracks = tiled(main, T, 'c');
  const crazeCracks = tiled(craze, T, 'z');
  const dark = tiled(stains.dark, T, 'd');
  const light = tiled(stains.light, T, 'l');
  const runs = tiled(stains.runs, T, 'r');
  const region = `x="${-pad}" y="${-pad}" width="${T + 2 * pad}" height="${T + 2 * pad}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"`;
  const noise = (id, type, freq, oct, s) =>
    `<feTurbulence x="0" y="0" width="${T}" height="${T}" type="${type}" baseFrequency="${freq}" numOctaves="${oct}" seed="${s}" stitchTiles="stitch" result="${id}"/>`;

  // Cada fisura se pinta dos veces: labio de luz desplazado hacia abajo-derecha y núcleo
  const mainUses = mainCracks.uses;
  const crazeUses = crazeCracks.uses;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${T}" height="${T}" viewBox="0 0 ${T} ${T}">
<!-- Concreto (macro): textura propia generada por scripts/textures/concreteTexture.js
     (npm run textures, semilla ${seed}). No editar a mano. Moteado, llana, manchas,
     chorreados y fisuras; grises con alfa sobre el tablero violeta. Mosaico de ${T} px. -->
<defs>
<filter id="mottleLight" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
${noise('m', 'fractalNoise', '0.0042', 5, 5)}
<feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0.62 0 0 0 -0.32"/>
</filter>
<filter id="mottleDark" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
${noise('m', 'fractalNoise', '0.0042', 5, 5)}
<feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -0.8 0 0 0 0.37"/>
</filter>
<filter id="trowel" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
${noise('t', 'fractalNoise', '0.0028 0.05', 3, 19)}
<feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -0.45 0 0 0 0.25"/>
</filter>
<filter id="ragged" ${region}>
${noise('w', 'fractalNoise', '0.02', 3, 23)}
<feTile in="w" result="wt"/>
<feDisplacementMap in="SourceGraphic" in2="wt" scale="70" xChannelSelector="R" yChannelSelector="G" result="d"/>
<feGaussianBlur in="d" stdDeviation="14"/>
</filter>
<filter id="runSoft" ${region}>
${noise('w', 'fractalNoise', '0.03 0.008', 2, 29)}
<feTile in="w" result="wt"/>
<feDisplacementMap in="SourceGraphic" in2="wt" scale="8" xChannelSelector="R" yChannelSelector="G" result="d"/>
<feGaussianBlur in="d" stdDeviation="1.6"/>
</filter>
${mainCracks.defs}
${crazeCracks.defs}
${dark.defs}
${light.defs}
${runs.defs}
</defs>
<rect width="${T}" height="${T}" filter="url(#mottleDark)"/>
<rect width="${T}" height="${T}" filter="url(#mottleLight)"/>
<rect width="${T}" height="${T}" filter="url(#trowel)"/>
<g filter="url(#ragged)">
<g fill="#000" fill-opacity=".16">${dark.uses}</g>
<g fill="#fff" fill-opacity=".05">${light.uses}</g>
</g>
<g filter="url(#runSoft)" fill="#000" fill-opacity=".12">${runs.uses}</g>
<g fill="#fff" fill-opacity=".09" transform="translate(.9 .9)">${mainUses}</g>
<g fill="#000" fill-opacity=".62">${mainUses}</g>
<g fill="#fff" fill-opacity=".05" transform="translate(.6 .6)">${crazeUses}</g>
<g fill="#000" fill-opacity=".34">${crazeUses}</g>
</svg>
`;
}
