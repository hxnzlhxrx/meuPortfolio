import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import CardSwap, { Card } from './CardSwap.jsx';

/** Posición X en reposo de cada carta, leída del transform que escribe el componente. */
const restX = (container) =>
  [...container.querySelectorAll('[data-swap-index]')].map((el) =>
    Number(/translate3d\((-?[\d.]+)px/.exec(el.style.transform)[1]),
  );

const renderDeck = (props = {}) =>
  render(
    <CardSwap label="Projetos" intro={false} autoplay={false} {...props}>
      <Card>A</Card>
      <Card>B</Card>
      <Card>C</Card>
    </CardSwap>,
  );

describe('CardSwap', () => {
  beforeEach(() => {
    // Sin animación: la pila se coloca en su sitio en el montaje.
    window.matchMedia = vi.fn().mockReturnValue({ matches: true });
  });
  afterEach(() => {
    delete window.matchMedia;
  });

  it('expone una región con nombre accesible y oculta las cartas de detrás', () => {
    const { container } = renderDeck();
    expect(screen.getByRole('region', { name: 'Projetos' })).toBeInTheDocument();
    const slots = container.querySelectorAll('[data-swap-index]');
    expect(slots[0]).not.toHaveAttribute('aria-hidden');
    expect(slots[1]).toHaveAttribute('aria-hidden', 'true');
    expect(slots[2]).toHaveAttribute('aria-hidden', 'true');
  });

  it('en espejo (por defecto) la pila se abre hacia la izquierda: las cartas avanzan a la derecha', () => {
    const { container } = renderDeck();
    const [front, second, third] = restX(container);
    expect(front).toBe(0);
    expect(second).toBeLessThan(front);
    expect(third).toBeLessThan(second);
  });

  it('sin espejo conserva la orientación original de React Bits', () => {
    const { container } = renderDeck({ mirrored: false });
    const [front, second] = restX(container);
    expect(second).toBeGreaterThan(front);
  });

  it('la flecha derecha pasa a la siguiente carta', () => {
    const onChange = vi.fn();
    renderDeck({ onChange });
    act(() => {
      screen
        .getByRole('region')
        .dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    });
    expect(onChange).toHaveBeenCalledWith(1);
  });

  it('sin items ni children no pinta cartas', () => {
    const { container } = render(<CardSwap label="Vacío" />);
    expect(container.querySelectorAll('[data-swap-index]')).toHaveLength(0);
  });
});
