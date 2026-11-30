import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ShapeWaves } from './ShapeWaves.jsx';
import { fitText } from './shapeWavesEngine.js';

describe('ShapeWaves', () => {
  it('es un canvas decorativo, sin eventos, con la opacidad pedida', () => {
    const { container } = render(<ShapeWaves opacity={0.18} />);
    const canvas = container.querySelector('canvas');
    expect(canvas).toHaveAttribute('aria-hidden', 'true');
    expect(canvas.style.opacity).toBe('0.18');
  });

  it('sin contexto 2D (jsdom) no falla al montar ni al desmontar', () => {
    const { unmount } = render(<ShapeWaves />);
    expect(() => unmount()).not.toThrow();
  });
});

describe('fitText', () => {
  // Ancho aproximado a 100 px: 58 px por carácter
  const measure = (line) => line.length * 58;
  const layouts = [['</gishikoDev_>']];
  const o = { textSize: 0.7, textWidth: 0.92, lineHeight: 1.05 };

  it.each([
    [375, 667],
    [390, 844],
    [844, 390],
    [1440, 900],
    [2560, 1080],
  ])('en %ix%i queda en una línea y sin desbordar el ancho', (w, h) => {
    const { lines, fontPx } = fitText(measure, layouts, w, h, o);
    expect(lines).toEqual(['</gishikoDev_>']);
    expect(measure(lines[0]) * (fontPx / 100)).toBeLessThanOrEqual(w * 0.92 + 0.01);
    expect(fontPx * 1.05).toBeLessThanOrEqual(h * 0.7 + 0.01);
  });
});
