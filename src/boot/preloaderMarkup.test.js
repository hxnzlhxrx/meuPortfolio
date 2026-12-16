import { describe, expect, it } from 'vitest';
import { DEVTAG_SILHOUETTE } from './devtagSilhouette.js';
import { PRELOADER_ID, preloaderMarkup, waterGeometry, waveSurface } from './preloaderMarkup.js';

// En un <div> del documento (el contenido de un <template> no tiene ventana y jest-dom lo rechaza)
const parse = () => {
  const host = document.createElement('div');
  host.innerHTML = preloaderMarkup();
  return host.firstElementChild;
};

describe('silueta del DevTag', () => {
  it('trae un trazado cerrado por carácter de </gishikoDev_>', () => {
    expect(DEVTAG_SILHOUETTE.text).toBe('</gishikoDev_>');
    expect(DEVTAG_SILHOUETTE.glyphs).toHaveLength(14);
    for (const glyph of DEVTAG_SILHOUETTE.glyphs) expect(glyph).toMatch(/^M[^']*Z$/);
  });

  it('cabe en la caja del anillo del DevTag (33 px de alto, texto a 15.5 px de cada lado)', () => {
    const { width, height, ink } = DEVTAG_SILHOUETTE;
    expect(height).toBe(33);
    expect(ink.left).toBeGreaterThan(15);
    expect(ink.right).toBeLessThan(width - 15);
    expect(ink.top).toBeGreaterThan(0);
    expect(ink.bottom).toBeLessThan(height);
  });
});

describe('preloaderMarkup', () => {
  it('es decorativo, sin scripts en línea y siempre igual', () => {
    const html = preloaderMarkup();
    expect(html).toBe(preloaderMarkup());
    expect(html).not.toMatch(/<script/i);
    const overlay = parse();
    expect(overlay.id).toBe(PRELOADER_ID);
    expect(overlay).toHaveAttribute('aria-hidden', 'true');
  });

  it('dibuja las letras una vez y las reutiliza como recorte, vidrio, relleno y filete', () => {
    const overlay = parse();
    const svg = overlay.querySelector('svg');
    const { width, height, glyphs } = DEVTAG_SILHOUETTE;
    expect(svg).toHaveAttribute('viewBox', `0 0 ${width} ${height}`);
    expect(svg.querySelector('#boot-glyphs')).toHaveAttribute('d', glyphs.join(''));
    expect(svg.querySelector('clipPath#boot-clip use')).toHaveAttribute('href', '#boot-glyphs');
    expect(svg.querySelectorAll('use[href="#boot-glyphs"]')).toHaveLength(4);
    expect(svg.querySelector('[clip-path="url(#boot-clip)"] [data-boot-level]')).not.toBeNull();
  });

  it('expone los ganchos de finishPreloader y las variables de nivel', () => {
    const overlay = parse();
    expect(overlay.querySelector('[data-boot-backdrop]')).not.toBeNull();
    const logo = overlay.querySelector('[data-boot-logo]');
    for (const name of ['--boot-w', '--boot-h', '--boot-empty', '--boot-full', '--boot-rest']) {
      expect(logo.style.getPropertyValue(name)).not.toBe('');
    }
    expect(overlay.querySelectorAll('.boot__bubble')).toHaveLength(16);
  });
});

describe('agua', () => {
  const { levels, depth, front, back } = waterGeometry();
  const { width, ink } = DEVTAG_SILHOUETTE;

  it('sube de vacío (bajo la tinta) a lleno (sobre la tinta) pasando por los niveles de espera', () => {
    expect(levels.empty - back.lift - back.amplitude).toBeGreaterThan(ink.bottom);
    expect(levels.full + front.amplitude).toBeLessThan(ink.top);
    expect(levels.empty).toBeGreaterThan(levels.rest);
    expect(levels.rest).toBeGreaterThan(levels.holdFast);
    expect(levels.holdFast).toBeGreaterThan(levels.holdSlow);
    expect(levels.holdSlow).toBeGreaterThan(levels.full);
    // Lleno, el agua sigue cubriendo hasta el fondo de las letras
    expect(levels.full + depth).toBeGreaterThan(ink.bottom);
  });

  it('las olas cubren todo el ancho durante su desplazamiento de un periodo', () => {
    for (const wave of [front, back]) {
      expect(wave.from).toBe(-wave.period);
      expect(wave.end).toBeGreaterThanOrEqual(width + wave.period);
    }
  });

  it('waveSurface encadena medias ondas suaves (Q + T) hasta el final pedido', () => {
    const { d, end } = waveSurface({ amplitude: 1, period: 10 }, -10, 30);
    expect(d).toMatch(/^M-10 0Q-7.5 -2 -5 0(T-?\d+(\.\d+)? 0)+$/);
    expect(end).toBe(30);
  });
});
