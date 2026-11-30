// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { getDrip } from './dripShape.js';

const numbers = (d) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

describe('Drip — pintura goteando', () => {
  it.each(['a', 'b'])('variante %s: franja ondulada + varios goteos curvos', (shape) => {
    const { pieces } = getDrip(shape);
    expect(pieces.length).toBeGreaterThan(6);
    for (const d of pieces) expect(d.split('M').length - 1).toBe(1); // piezas independientes
    expect(pieces[0]).toContain('C'); // borde inferior de la franja curvo, no recto
    for (const d of pieces.slice(1)) expect(d).toContain('C'); // gotas redondeadas
  });

  it('hay goteos de largo variado y todo cabe en el viewBox (1000×120)', () => {
    const { pieces } = getDrip('a');
    const bottoms = pieces
      .slice(1)
      .map((d) => Math.max(...numbers(d).filter((_, i) => i % 2 === 1)));
    expect(Math.max(...bottoms) - Math.min(...bottoms)).toBeGreaterThan(30);
    for (const d of pieces) {
      const nums = numbers(d);
      nums.forEach((n, i) => {
        if (i % 2 === 0) expect(n).toBeLessThanOrEqual(1001);
        else expect(n).toBeLessThanOrEqual(120);
      });
    }
  });
});
