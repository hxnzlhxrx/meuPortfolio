// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { getSplat } from './splatShape.js';

const numbers = (d) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
const subpaths = (d) => d.split('M').length - 1;

describe('Splat — pintura líquida', () => {
  it.each(['a', 'b', 'c'])('variante %s: charco, brazos con gota, lágrimas y rocío', (shape) => {
    const { paint, runs, shine } = getSplat(shape);
    // Cada pieza va por separado y contiene un único subtrazo
    for (const piece of [...paint, ...runs]) expect(subpaths(piece)).toBe(1);
    // charco + ≥6 regueros + ≥10 lágrimas + rocío
    expect(paint.length).toBeGreaterThan(30);
    expect(paint[0]).toContain('C'); // contornos curvos (líquido), no polígonos
    expect(runs.length).toBeGreaterThanOrEqual(1); // ≥1 chorreón
    expect(shine.length).toBeGreaterThan(0);
  });

  it('el chorreón cae hacia abajo (gravedad)', () => {
    const ys = numbers(getSplat('a').runs.join('')).filter((_, i) => i % 2 === 1);
    expect(Math.max(...ys)).toBeGreaterThan(190);
  });

  it('todas las coordenadas de la pintura caben en el viewBox', () => {
    for (const shape of ['a', 'b', 'c']) {
      const { paint, runs } = getSplat(shape);
      const absolute = [...paint, ...runs].join('').replace(/a[^MZ]*/g, ''); // ignora arcos relativos
      for (const n of numbers(absolute)) {
        expect(n).toBeGreaterThanOrEqual(-1);
        expect(n).toBeLessThanOrEqual(241);
      }
    }
  });
});
