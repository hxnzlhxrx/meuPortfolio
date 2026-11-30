/**
 * Motor de dibujo de ShapeWaves (canvas 2D, sin dependencias).
 *
 * Cada celda de la rejilla calcula una intensidad = max(onda, máscara del texto), la ajusta
 * con contraste/brillo, la atenúa en los bordes (fade) y en la intro, y le suma el splash del
 * puntero. La figura se dibuja con tamaño ∝ intensidad. Para que sea barato, las celdas se
 * agrupan por (figura, color, nivel de alfa) y cada grupo es un único trazado → ~20 `fill()`
 * por cuadro en lugar de miles.
 */

const DEFAULTS = {
  text: '</>',
  textLayouts: null,
  fontFamily: 'Geist, "Geist Sans", system-ui, sans-serif',
  fontWeight: 500,
  textSize: 0.6,
  textWidth: 0.9,
  lineHeight: 1.05,
  minGlyphCells: 14,
  minCellSize: 6,
  shapes: 'mixed',
  cellSize: 10,
  dotSize: 0.75,
  color: '#929292',
  hoverColor: '#ffffff',
  backgroundColor: 'transparent',
  speed: 1,
  scale: 1,
  contrast: 1,
  brightness: 0.4,
  flow: 0,
  direction: 0,
  fade: 0.25,
  interactive: true,
  splashRadius: 40,
  splashStrength: 0.4,
  glow: 0.35,
  intro: true,
  introDuration: 1.6,
  paused: false,
};

const SHAPES = ['circle', 'square', 'triangle'];
const ALPHA_LEVELS = 6;
const FRAME_MS = 1000 / 30;
const RIPPLE_SPEED = 420; // px/s
const RIPPLE_LIFE = 1.1; // s
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (e0, e1, x) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

/**
 * Elige la distribución de líneas que da el texto más grande dentro de la caja
 * (ancho = `textWidth` · ancho, alto = `textSize` · alto). Así un texto largo ocupa una
 * línea en pantallas anchas y se apila en vertical en móvil. Las distribuciones con más
 * líneas solo ganan si agrandan el texto al menos un 12 %.
 *
 * @returns {{ lines: string[], fontPx: number }} tamaño en px CSS
 */
export function fitText(measure, layouts, width, height, o) {
  const boxW = width * o.textWidth;
  const boxH = height * o.textSize;
  let best = null;
  for (const lines of layouts) {
    const widest = Math.max(...lines.map((l) => measure(l)), 1); // ancho a 100 px
    const byW = (boxW / widest) * 100;
    const byH = boxH / (lines.length * o.lineHeight);
    const fontPx = Math.min(byW, byH);
    if (!best || fontPx > best.fontPx * (lines.length > best.lines.length ? 1.12 : 1)) {
      best = { lines, fontPx };
    }
  }
  return best;
}

/** Hash determinista por celda → figura estable en modo "mixed". */
const hash = (c, r) => {
  const h = Math.sin(c * 127.1 + r * 311.7) * 43758.5453;
  return h - Math.floor(h);
};

function addShape(path, shape, x, y, size) {
  const h = size / 2;
  if (shape === 'circle') {
    path.moveTo(x + h, y);
    path.arc(x, y, h, 0, Math.PI * 2);
  } else if (shape === 'square') {
    path.rect(x - h, y - h, size, size);
  } else {
    path.moveTo(x, y - h);
    path.lineTo(x + h, y + h);
    path.lineTo(x - h, y + h);
    path.closePath();
  }
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ current: object }} optionsRef
 * @returns {() => void} limpieza
 */
export function createShapeWaves(canvas, optionsRef) {
  const ctx = canvas.getContext('2d');
  const opt = () => ({ ...DEFAULTS, ...optionsRef.current });
  const reducedQuery = window.matchMedia?.(REDUCED_MOTION);

  let width = 0;
  let height = 0;
  let dpr = 1;
  let cols = 0;
  let rows = 0;
  let mask = new Float32Array(0);
  let cell = 10; // lado de celda efectivo (puede bajar en pantallas pequeñas)
  let glowImage = null;
  let maskKey = '';
  let frame = 0;
  let last = 0;
  let start = performance.now();
  const pointer = { x: -1e4, y: -1e4, active: false };
  /** @type {{ x: number, y: number, t: number }[]} */
  const ripples = [];

  function buildMask(o) {
    const layouts = o.textLayouts?.length ? o.textLayouts : [String(o.text).split('\n')];
    const key = [
      width,
      height,
      o.cellSize,
      JSON.stringify(layouts),
      o.fontFamily,
      o.fontWeight,
      o.textSize,
      o.textWidth,
      o.lineHeight,
    ].join('|');
    if (key === maskKey) return;
    maskKey = key;

    const fontAt = (px) => `${o.fontWeight} ${px}px ${o.fontFamily}`;
    const probe = document.createElement('canvas').getContext('2d');
    probe.font = fontAt(100);
    const measure = (line) => {
      const m = probe.measureText(line);
      const ink = (m.actualBoundingBoxLeft ?? 0) + (m.actualBoundingBoxRight ?? 0);
      return Math.max(m.width, ink);
    };
    const { lines, fontPx } = fitText(measure, layouts, width, height, o);

    // Si las letras quedan con pocas celdas de alto, los trazos no se leen: se achica la
    // celda (hasta `minCellSize`) para mantener ~`minGlyphCells` celdas por cuerpo de letra
    cell = Math.min(o.cellSize, Math.max(o.minCellSize, fontPx / o.minGlyphCells));

    cols = Math.ceil(width / cell) + 1;
    rows = Math.ceil(height / cell) + 1;

    const paintText = (target, px, w, h) => {
      target.textAlign = 'center';
      target.textBaseline = 'middle';
      target.font = fontAt(px);
      const step = px * o.lineHeight;
      const top = h / 2 - (step * (lines.length - 1)) / 2;
      lines.forEach((line, i) => target.fillText(line, w / 2, top + i * step));
    };

    // Texto rasterizado a resolución de celda: 1 px = 1 celda
    const small = document.createElement('canvas');
    small.width = cols;
    small.height = rows;
    const sctx = small.getContext('2d');
    sctx.fillStyle = '#fff';
    paintText(sctx, fontPx / cell, width / cell, height / cell);
    const data = sctx.getImageData(0, 0, cols, rows).data;
    mask = new Float32Array(cols * rows);
    for (let i = 0; i < mask.length; i += 1) mask[i] = data[i * 4 + 3] / 255;

    // Resplandor del texto: imagen desenfocada precalculada (barata de pintar cada cuadro)
    glowImage = document.createElement('canvas');
    glowImage.width = Math.round(width * dpr);
    glowImage.height = Math.round(height * dpr);
    const gctx = glowImage.getContext('2d');
    gctx.scale(dpr, dpr);
    gctx.filter = `blur(${Math.max(8, cell * 2.4)}px)`;
    gctx.fillStyle = o.hoverColor;
    paintText(gctx, fontPx, width, height);
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    maskKey = '';
    draw(performance.now());
  }

  function draw(now) {
    const o = opt();
    const reduced = reducedQuery?.matches ?? false;
    buildMask(o);

    const t = reduced ? 0 : ((now - start) / 1000) * o.speed;
    const introP =
      o.intro && !reduced ? clamp01((now - start) / 1000 / Math.max(0.01, o.introDuration)) : 1;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (o.backgroundColor && o.backgroundColor !== 'transparent') {
      ctx.fillStyle = o.backgroundColor;
      ctx.fillRect(0, 0, width, height);
    }

    // Ondas: dos sinusoides cruzadas giradas según `direction`
    const angle = (o.direction * Math.PI) / 180;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const k = 0.012 / Math.max(0.1, o.scale);
    const drift = t * (0.6 + o.flow * 2);

    const cx = width / 2;
    const cy = height / 2;
    const maxDist = Math.hypot(cx, cy);
    const fadePx = Math.max(1, Math.min(width, height) * o.fade);

    // Ondas del puntero vivas
    const nowS = now / 1000;
    for (let i = ripples.length - 1; i >= 0; i -= 1) {
      if (nowS - ripples[i].t > RIPPLE_LIFE) ripples.splice(i, 1);
    }

    const shapeList = o.shapes === 'mixed' ? SHAPES : [o.shapes];
    /** @type {Map<string, Path2D>} */
    const buckets = new Map();
    const getPath = (shape, hover, level) => {
      const key = `${shape}|${hover ? 1 : 0}|${level}`;
      let p = buckets.get(key);
      if (!p) {
        p = new Path2D();
        buckets.set(key, p);
      }
      return p;
    };

    const maxSize = cell * o.dotSize;
    const splashR = o.splashRadius;

    for (let r = 0; r < rows; r += 1) {
      const y = r * cell + cell / 2;
      for (let c = 0; c < cols; c += 1) {
        const x = c * cell + cell / 2;

        const u = (x * cosA + y * sinA) * k;
        const v = (-x * sinA + y * cosA) * k;
        const wave =
          0.5 +
          0.25 * Math.sin(u * 3 + drift) +
          0.25 * Math.sin(v * 2.3 - drift * 0.8 + Math.sin(u * 1.7 + drift * 0.5));

        const m = mask[r * cols + c];
        let value = Math.max(wave * 0.55, m);
        value = clamp01((value - 0.5) * o.contrast + 0.5) * (0.35 + o.brightness * 1.6);

        // Bordes y revelado de la intro
        const edge = Math.min(x, y, width - x, height - y);
        // El texto no se desvanece en los bordes: en móvil ocupa casi todo el ancho
        let alpha = Math.max(smooth(0, fadePx, edge), m);
        if (introP < 1) {
          const d = Math.hypot(x - cx, y - cy);
          // Círculo que crece desde el centro con borde suave de 80 px
          alpha *= smooth(d, d + 80, introP * (maxDist + 80));
        }

        // Splash: resplandor bajo el puntero + anillos que se expanden
        let splash = 0;
        if (o.interactive && !reduced) {
          if (pointer.active) {
            const d = Math.hypot(x - pointer.x, y - pointer.y);
            if (d < splashR * 2) splash = Math.max(splash, 1 - d / (splashR * 2));
          }
          for (const rp of ripples) {
            const age = nowS - rp.t;
            const ring = age * RIPPLE_SPEED;
            const d = Math.hypot(x - rp.x, y - rp.y);
            const band = Math.abs(d - ring);
            if (band < splashR) {
              splash = Math.max(splash, (1 - band / splashR) * (1 - age / RIPPLE_LIFE));
            }
          }
        }

        const intensity = clamp01(value + splash * o.splashStrength);
        const a = clamp01(intensity * alpha);
        if (a < 0.04) continue;

        const size = maxSize * (0.3 + 0.7 * intensity) * (1 + splash * o.splashStrength * 0.5);
        const shape = shapeList[Math.floor(hash(c, r) * shapeList.length)];
        const hover = splash > 0.35;
        const level = Math.min(ALPHA_LEVELS - 1, Math.floor(a * ALPHA_LEVELS));
        addShape(getPath(shape, hover, level), shape, x, y, size);
      }
    }

    for (const [key, path] of buckets) {
      const [, hover, level] = key.split('|');
      ctx.globalAlpha = (Number(level) + 1) / ALPHA_LEVELS;
      ctx.fillStyle = hover === '1' ? o.hoverColor : o.color;
      ctx.fill(path);
    }

    if (o.glow > 0 && glowImage) {
      ctx.globalAlpha = o.glow * introP;
      ctx.globalCompositeOperation = 'lighter';
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(glowImage, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.globalAlpha = 1;
  }

  function loop(now) {
    frame = requestAnimationFrame(loop);
    if (opt().paused || document.hidden) return;
    if (now - last < FRAME_MS) return;
    last = now;
    draw(now);
  }

  function startLoop() {
    cancelAnimationFrame(frame);
    if (reducedQuery?.matches) {
      draw(performance.now()); // un solo cuadro estático
      return;
    }
    frame = requestAnimationFrame(loop);
  }

  let lastRipple = 0;
  function onPointerMove(e) {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
    const nowS = performance.now() / 1000;
    if (nowS - lastRipple > 0.18) {
      lastRipple = nowS;
      ripples.push({ x: e.clientX, y: e.clientY, t: nowS });
      if (ripples.length > 6) ripples.shift();
    }
  }
  function onPointerDown(e) {
    ripples.push({ x: e.clientX, y: e.clientY, t: performance.now() / 1000 });
  }
  function onPointerLeave() {
    pointer.active = false;
  }

  let resizeTimer = 0;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 120);
  }

  // Si la fuente del texto llega después, rehacer la máscara
  document.fonts?.ready?.then(() => {
    maskKey = '';
  });

  window.addEventListener('resize', onResize);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  document.documentElement.addEventListener('pointerleave', onPointerLeave);
  reducedQuery?.addEventListener?.('change', startLoop);

  start = performance.now();
  resize();
  startLoop();

  return () => {
    cancelAnimationFrame(frame);
    clearTimeout(resizeTimer);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerdown', onPointerDown);
    document.documentElement.removeEventListener('pointerleave', onPointerLeave);
    reducedQuery?.removeEventListener?.('change', startLoop);
  };
}
