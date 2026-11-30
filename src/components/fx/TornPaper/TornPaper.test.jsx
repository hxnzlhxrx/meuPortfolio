import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { buildTear, FRAY, STRIP } from './tear.js';
import { TornPaper } from './TornPaper.jsx';

describe('TornPaper — papel rasgado', () => {
  it('el borde es irregular a varias escalas, no una línea recta', () => {
    const { inner } = buildTear(7, { length: 1000, points: 140, unitsPerPx: 2.2 });
    const depths = inner.map(([, d]) => d);
    const range = Math.max(...depths) - Math.min(...depths);
    expect(range).toBeGreaterThan(8); // se come entre ~2 y ~14 px del borde
    const steps = depths.slice(1).map((d, i) => Math.abs(d - depths[i]));
    expect(steps.filter((s) => s > 1).length).toBeGreaterThan(20); // dientes, no ondas lisas
  });

  it('deja una franja blanca de grosor variable y capilares dentro del margen', () => {
    const tear = buildTear(7, { length: 1000, points: 140, unitsPerPx: 2.2 });
    const widths = tear.outer.map(([, d], i) => d - tear.inner[i][1]);
    expect(Math.min(...widths)).toBeGreaterThan(1);
    expect(Math.max(...widths) - Math.min(...widths)).toBeGreaterThan(1.5);
    expect(tear.strong.length + tear.faint.length).toBeGreaterThan(80);
    for (const fiber of [...tear.strong, ...tear.faint]) {
      expect(fiber.ed).toBeLessThanOrEqual(STRIP + FRAY + 6);
    }
  });

  it('es determinista: misma semilla, mismo borde', () => {
    const opts = { length: 60, points: 26, unitsPerPx: 1.5 };
    expect(buildTear(3, opts)).toEqual(buildTear(3, opts));
    expect(buildTear(3, opts)).not.toEqual(buildTear(4, opts));
  });

  it('mantiene el contenido accesible y la decoración oculta', () => {
    render(
      <TornPaper as="p" edges="sides" seed={3}>
        Olá
      </TornPaper>,
    );
    const paper = screen.getByText('Olá');
    expect(paper.tagName).toBe('P');
    expect(paper.style.maskImage).toContain('data:image/svg+xml');
    const edges = paper.parentElement.querySelectorAll('svg');
    expect(edges).toHaveLength(2);
    edges.forEach((svg) => expect(svg).toHaveAttribute('aria-hidden', 'true'));
  });
});
