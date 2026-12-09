import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  BOARD_BASE,
  buildCracks,
  buildPores,
  renderMacro,
  renderMicro,
  TEXTURE_BUDGET,
  toRGBA,
  wrapOffsets,
} from './concreteTexture.js';

// Vitest corre desde la raíz del proyecto (en jsdom, import.meta.url no es una ruta de disco)
const asset = (name) => resolve('src/assets/textures', name);

/** Diferencia media de luminancia entre dos columnas (x1, x2) de una imagen RGBA */
function columnDiff(rgba, size, x1, x2) {
  let sum = 0;
  for (let y = 0; y < size; y += 1) {
    sum += Math.abs(rgba[(y * size + x1) * 4] - rgba[(y * size + x2) * 4]);
  }
  return sum / size;
}

/** Igual, entre dos filas */
function rowDiff(rgba, size, y1, y2) {
  let sum = 0;
  for (let x = 0; x < size; x += 1) {
    sum += Math.abs(rgba[(y1 * size + x) * 4] - rgba[(y2 * size + x) * 4]);
  }
  return sum / size;
}

describe('textura de concreto — generador de bitmaps', () => {
  it('es determinista: misma semilla, mismos píxeles; otra semilla, otros', () => {
    const a = toRGBA(renderMicro({ seed: 7, tile: 64, scale: 1 }), BOARD_BASE);
    const b = toRGBA(renderMicro({ seed: 7, tile: 64, scale: 1 }), BOARD_BASE);
    const c = toRGBA(renderMicro({ seed: 8, tile: 64, scale: 1 }), BOARD_BASE);
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
  });

  it('el micro sale opaco sobre el violeta base y el macro, en grises con alfa', () => {
    const micro = toRGBA(renderMicro({ tile: 64, scale: 1 }), BOARD_BASE);
    for (let i = 3; i < micro.length; i += 4) expect(micro[i]).toBe(255);

    const macro = toRGBA(renderMacro({ tile: 160 }));
    let translucent = 0;
    for (let i = 0; i < macro.length; i += 4) {
      expect(macro[i]).toBe(macro[i + 1]);
      expect(macro[i + 1]).toBe(macro[i + 2]);
      if (macro[i + 3] < 255) translucent += 1;
    }
    expect(translucent).toBe(macro.length / 4);
  });

  it('el mosaico no tiene costuras: el salto entre bordes opuestos es como entre vecinos', () => {
    for (const [canvas, base] of [
      [renderMicro({ tile: 128, scale: 1 }), BOARD_BASE],
      [renderMacro({ tile: 192 }), undefined],
    ]) {
      const { size } = canvas;
      const rgba = toRGBA(canvas, base);
      const inner = (columnDiff(rgba, size, 40, 41) + columnDiff(rgba, size, 90, 91)) / 2;
      expect(columnDiff(rgba, size, size - 1, 0)).toBeLessThan(inner * 1.8 + 1);
      const innerRows = (rowDiff(rgba, size, 40, 41) + rowDiff(rgba, size, 90, 91)) / 2;
      expect(rowDiff(rgba, size, size - 1, 0)).toBeLessThan(innerRows * 1.8 + 1);
    }
  });

  it('los WebP versionados existen y caben en el presupuesto', () => {
    for (const name of ['concrete.webp', 'concrete-macro.webp']) {
      const bytes = readFileSync(asset(name));
      expect(bytes.subarray(0, 4).toString('latin1')).toBe('RIFF');
      expect(bytes.subarray(8, 12).toString('latin1')).toBe('WEBP');
      expect(statSync(asset(name)).size).toBeLessThanOrEqual(TEXTURE_BUDGET);
    }
  });
});

describe('textura de concreto — geometría', () => {
  it('wrapOffsets repite al otro lado lo que cruza un borde (también en esquina)', () => {
    expect(wrapOffsets([10, 10, 20, 20], 100)).toEqual([]);
    expect(wrapOffsets([95, 10, 105, 20], 100)).toEqual([[-100, 0]]);
    expect(wrapOffsets([-5, -5, 5, 5], 100)).toEqual([
      [0, 100],
      [100, 0],
      [100, 100],
    ]);
  });

  it('poros: muchos diminutos y pocos grandes, con suelo iluminado solo en los grandes', () => {
    const { tiny, holes, floors } = buildPores(1);
    const tinyCount = tiny[0].length + tiny[1].length;
    const holeCount = holes[0].length + holes[1].length + holes[2].length;
    expect(tinyCount).toBeGreaterThan(holeCount);
    expect(floors.length).toBeGreaterThan(0);
    expect(floors.length).toBeLessThanOrEqual(holeCount);
  });

  it('fisuras: 4 troncos con ramas y una red de cuarteado', () => {
    const { main, craze } = buildCracks(3);
    expect(main.filter((c) => c.depth === 0)).toHaveLength(4);
    expect(main.some((c) => c.depth > 0)).toBe(true);
    expect(craze.length).toBeGreaterThanOrEqual(9);
    for (const c of [...main, ...craze]) expect(c.points.length).toBeGreaterThan(6);
  });
});
