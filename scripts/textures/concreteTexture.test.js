import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildCracks,
  buildMacroSvg,
  buildMicroSvg,
  buildPores,
  MACRO_TILE,
  MICRO_TILE,
  TEXTURE_BUDGET,
  wrapOffsets,
} from './concreteTexture.js';

// Vitest corre desde la raíz del proyecto (en jsdom, import.meta.url no es una ruta de disco)
// Sin \r: con core.autocrlf, un checkout en Windows guarda los SVG con CRLF
const asset = (name) =>
  readFileSync(resolve('src/assets/textures', name), 'utf8').replace(/\r\n/g, '\n');

function parse(svg) {
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
  expect(doc.querySelector('parsererror')).toBeNull();
  return doc;
}

describe('textura de concreto — generador', () => {
  it('es determinista: misma semilla, mismo SVG; otra semilla, otro SVG', () => {
    expect(buildMicroSvg(7)).toBe(buildMicroSvg(7));
    expect(buildMacroSvg(7)).toBe(buildMacroSvg(7));
    expect(buildMicroSvg(7)).not.toBe(buildMicroSvg(8));
  });

  it('los archivos versionados están al día con el generador (npm run textures)', () => {
    expect(asset('concrete.svg')).toBe(buildMicroSvg());
    expect(asset('concrete-macro.svg')).toBe(buildMacroSvg());
  });

  it('genera SVG bien formado, con el tamaño de mosaico y bajo presupuesto', () => {
    for (const [svg, tile] of [
      [buildMicroSvg(), MICRO_TILE],
      [buildMacroSvg(), MACRO_TILE],
    ]) {
      const root = parse(svg).documentElement;
      expect(root.getAttribute('width')).toBe(String(tile));
      expect(root.getAttribute('height')).toBe(String(tile));
      expect(new TextEncoder().encode(svg).length).toBeLessThanOrEqual(TEXTURE_BUDGET);
    }
  });

  it('todo el ruido se cose en el mosaico (stitchTiles) para que no haya costuras', () => {
    for (const svg of [buildMicroSvg(), buildMacroSvg()]) {
      const noises = [...parse(svg).getElementsByTagName('feTurbulence')];
      expect(noises.length).toBeGreaterThan(0);
      for (const noise of noises) expect(noise.getAttribute('stitchTiles')).toBe('stitch');
    }
  });

  it('cada <use> apunta a una geometría definida', () => {
    const doc = parse(buildMacroSvg());
    const ids = new Set([...doc.querySelectorAll('[id]')].map((el) => el.id));
    const uses = [...doc.getElementsByTagName('use')];
    expect(uses.length).toBeGreaterThan(0);
    for (const use of uses) expect(ids.has(use.getAttribute('href').slice(1))).toBe(true);
  });
});

describe('textura de concreto — mosaico sin costuras', () => {
  it('wrapOffsets repite al otro lado lo que cruza un borde (también en esquina)', () => {
    expect(wrapOffsets([10, 10, 20, 20], 100)).toEqual([]);
    expect(wrapOffsets([95, 10, 105, 20], 100)).toEqual([[-100, 0]]);
    expect(wrapOffsets([-5, -5, 5, 5], 100)).toEqual([
      [0, 100],
      [100, 0],
      [100, 100],
    ]);
  });

  it('los poros que cruzan un borde aparecen también en el borde opuesto', () => {
    const { tiny, holes } = buildPores(1);
    const all = [...tiny[0], ...tiny[1], ...holes[0], ...holes[1], ...holes[2]];
    const starts = all.map((d) =>
      d
        .match(/^M(-?[\d.]+) ?(-?[\d.]+)/)
        .slice(1)
        .map(Number),
    );
    const outside = starts.filter(([x, y]) => x < 0 || y < 0 || x > MICRO_TILE || y > MICRO_TILE);
    // Hay poros recortados por el borde y cada copia tiene su original dentro del mosaico
    expect(outside.length).toBeGreaterThan(0);
    for (const [x, y] of outside) {
      const wrapped = [
        ((x % MICRO_TILE) + MICRO_TILE) % MICRO_TILE,
        ((y % MICRO_TILE) + MICRO_TILE) % MICRO_TILE,
      ];
      const twin = starts.some(
        ([a, b]) => Math.abs(a - wrapped[0]) < 0.11 && Math.abs(b - wrapped[1]) < 0.11,
      );
      expect(twin).toBe(true);
    }
  });

  it('fisuras: troncos con ramas, más finas que sus troncos', () => {
    const { main, craze } = buildCracks(3);
    expect(main.filter((c) => c.depth === 0)).toHaveLength(4);
    expect(main.some((c) => c.depth > 0)).toBe(true);
    expect(craze.length).toBeGreaterThanOrEqual(9);
    for (const c of [...main, ...craze]) expect(c.d).toMatch(/^M-?[\d.]+ -?[\d.]+l.+Z$/);
  });
});
