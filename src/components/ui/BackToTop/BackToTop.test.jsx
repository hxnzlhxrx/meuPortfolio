import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '@/i18n';
import { BackToTop } from './BackToTop.jsx';

describe('BackToTop', () => {
  beforeEach(() => {
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      cb(0);
      return 1;
    });
    window.scrollTo = vi.fn();
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 800 });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
  });

  const scrollTo = (y) =>
    act(() => {
      Object.defineProperty(window, 'scrollY', { configurable: true, value: y });
      window.dispatchEvent(new Event('scroll'));
    });

  it('está oculto (sin foco ni árbol accesible) arriba de la página', () => {
    render(<BackToTop />);
    const button = screen.getByRole('button', { hidden: true });
    expect(button).toHaveAttribute('data-visible', 'false');
    expect(button).toHaveAttribute('tabindex', '-1');
    expect(button).toHaveAttribute('aria-hidden', 'true');
  });

  it('aparece tras bajar una pantalla, con nombre accesible y solo la flecha', () => {
    render(<BackToTop />);
    scrollTo(1200);
    const button = screen.getByRole('button', { name: /top|topo|arriba|haut/i });
    expect(button).toHaveAttribute('data-visible', 'true');
    expect(button.textContent).toBe('');
  });

  it('sube al inicio y lleva el foco al contenido', () => {
    const main = document.createElement('main');
    main.id = 'conteudo';
    main.tabIndex = -1;
    document.body.append(main);

    render(<BackToTop />);
    scrollTo(1200);
    fireEvent.click(screen.getByRole('button', { name: /top|topo|arriba|haut/i }));

    expect(window.scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }));
    expect(document.activeElement).toBe(main);
    main.remove();
  });
});
