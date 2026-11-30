import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ParallaxLayer } from '@/components/fx/Parallax/ParallaxLayer.jsx';
import { BentoCell } from './BentoCell.jsx';

/** Simula matchMedia para la consulta de puntero fino + movimiento permitido. */
function mockMedia(matches) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
  );
}

function renderCell() {
  render(
    <BentoCell tone="paper" decoration={<ParallaxLayer depth={0.5}>x</ParallaxLayer>}>
      <p>contenido</p>
    </BentoCell>,
  );
  const cell = screen.getByText('contenido').closest('[data-tone]');
  cell.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 100 });
  return cell;
}

describe('BentoCell — escena con parallax', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('el plano de profundidad es decorativo y expone su profundidad', () => {
    renderCell();
    const layer = document.querySelector('[data-depth]');
    expect(layer).toHaveAttribute('aria-hidden', 'true');
    expect(layer.style.getPropertyValue('--depth')).toBe('0.5');
  });

  it('con puntero fino, el movimiento escribe --px/--py (−1…1) y salir los limpia', async () => {
    mockMedia(true);
    const cell = renderCell();
    fireEvent.pointerMove(cell, { clientX: 150, clientY: 25 });
    await new Promise((resolve) => requestAnimationFrame(resolve));
    expect(cell.style.getPropertyValue('--px')).toBe('0.500');
    expect(cell.style.getPropertyValue('--py')).toBe('-0.500');

    fireEvent.pointerLeave(cell);
    expect(cell.style.getPropertyValue('--px')).toBe('');
  });

  it('en táctil o con movimiento reducido no hay parallax de puntero', async () => {
    mockMedia(false);
    const cell = renderCell();
    fireEvent.pointerMove(cell, { clientX: 150, clientY: 25 });
    await new Promise((resolve) => requestAnimationFrame(resolve));
    expect(cell.style.getPropertyValue('--px')).toBe('');
  });
});
