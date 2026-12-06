import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import i18n from '@/i18n';
import { ContactFab } from './ContactFab.jsx';

/** IntersectionObserver controlable: `intersect(el, bool)` simula entrar/salir de pantalla. */
let observers = [];
class FakeObserver {
  constructor(cb) {
    this.cb = cb;
    this.targets = [];
    observers.push(this);
  }
  observe(el) {
    this.targets.push(el);
  }
  disconnect() {}
}
const intersect = (target, isIntersecting) =>
  act(() => {
    observers
      .filter((o) => o.targets.includes(target))
      .forEach((o) => o.cb([{ target, isIntersecting }]));
  });

const scrollTo = (y) =>
  act(() => {
    Object.defineProperty(window, 'scrollY', { configurable: true, value: y });
    window.dispatchEvent(new Event('scroll'));
  });

const getFab = () => screen.getByRole('link', { hidden: true });

describe('ContactFab', () => {
  beforeEach(async () => {
    await act(() => i18n.changeLanguage('pt'));
    observers = [];
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    // Síncrono y devuelve 0: el componente guarda el id tras ejecutarse el callback, y con
    // un id ≠ 0 creería que hay un cuadro pendiente e ignoraría los scrolls siguientes
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      cb(0);
      return 0;
    });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 800 });
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
  });

  it('oculto en el hero (sin foco ni árbol accesible)', () => {
    render(<ContactFab />);
    const fab = getFab();
    expect(fab).toHaveAttribute('data-visible', 'false');
    expect(fab).toHaveAttribute('tabindex', '-1');
    expect(fab).toHaveAttribute('aria-hidden', 'true');
  });

  it('tras el hero aparece extendido y lleva a la sección de contacto', () => {
    render(<ContactFab />);
    scrollTo(1000);
    const fab = screen.getByRole('link', { name: 'Fale comigo' });
    expect(fab).toHaveAttribute('href', '#contato');
    expect(fab).toHaveAttribute('data-visible', 'true');
    expect(fab).not.toHaveAttribute('tabindex');
  });

  it('se pliega al bajar y se despliega al subir (con umbral anti-parpadeo)', () => {
    render(<ContactFab />);
    scrollTo(1000);
    expect(getFab()).toHaveAttribute('data-expanded', 'false');
    scrollTo(996); // 4 px: por debajo del umbral, no cambia
    expect(getFab()).toHaveAttribute('data-expanded', 'false');
    scrollTo(980);
    expect(getFab()).toHaveAttribute('data-expanded', 'true');
    scrollTo(1100);
    expect(getFab()).toHaveAttribute('data-expanded', 'false');
  });

  it('se oculta con la sección de contacto o el pie en pantalla', () => {
    const contact = document.createElement('section');
    contact.id = 'contato';
    const footer = document.createElement('footer');
    document.body.append(contact, footer);

    render(<ContactFab />);
    scrollTo(1500);
    expect(getFab()).toHaveAttribute('data-visible', 'true');

    intersect(contact, true);
    expect(getFab()).toHaveAttribute('data-visible', 'false');
    intersect(footer, true);
    intersect(contact, false);
    expect(getFab()).toHaveAttribute('data-visible', 'false');
    intersect(footer, false);
    expect(getFab()).toHaveAttribute('data-visible', 'true');
  });

  it('un toque rápido mantiene el estado pulsado un mínimo antes de soltar', () => {
    vi.useFakeTimers();
    try {
      render(<ContactFab />);
      scrollTo(1000);
      const fab = getFab();
      expect(fab).toHaveAttribute('data-pressed', 'false');

      fireEvent.pointerDown(fab);
      expect(fab).toHaveAttribute('data-pressed', 'true');
      fireEvent.pointerUp(fab); // soltar al instante: sigue pulsado
      expect(fab).toHaveAttribute('data-pressed', 'true');

      act(() => vi.advanceTimersByTime(300));
      expect(fab).toHaveAttribute('data-pressed', 'false');

      fireEvent.keyDown(fab, { key: 'Enter' });
      expect(fab).toHaveAttribute('data-pressed', 'true');
      fireEvent.keyUp(fab, { key: 'Enter' });
      act(() => vi.advanceTimersByTime(300));
      expect(fab).toHaveAttribute('data-pressed', 'false');
    } finally {
      vi.useRealTimers();
    }
  });

  it('etiqueta traducida en los 4 idiomas', async () => {
    render(<ContactFab />);
    scrollTo(1000);
    for (const [lng, label] of [
      ['es', 'Hablemos'],
      ['en', "Let's talk"],
      ['fr', 'Parlons-en'],
    ]) {
      await act(() => i18n.changeLanguage(lng));
      expect(screen.getByRole('link', { name: label })).toBeInTheDocument();
    }
  });
});
