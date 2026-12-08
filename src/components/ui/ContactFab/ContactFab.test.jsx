import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import i18n from '@/i18n';
import { ContactFab, MAX_NUDGES, NUDGE_IDLE_MS, NUDGE_MS } from './ContactFab.jsx';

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

  describe('llamada a la acción periódica', () => {
    // Sin falsear requestAnimationFrame: el mock síncrono del scroll tiene que seguir activo
    beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] }));
    afterEach(() => {
      vi.useRealTimers();
      delete window.matchMedia;
    });

    const wait = (ms) => act(() => vi.advanceTimersByTime(ms));

    it('tras unos segundos de quietud se despliega un momento y se recoge', () => {
      render(<ContactFab />);
      scrollTo(1000);
      const fab = getFab();
      expect(fab).toHaveAttribute('data-nudge', 'false');

      wait(NUDGE_IDLE_MS - 100);
      expect(fab).toHaveAttribute('data-nudge', 'false');
      wait(100);
      expect(fab).toHaveAttribute('data-nudge', 'true');
      wait(NUDGE_MS);
      expect(fab).toHaveAttribute('data-nudge', 'false');
    });

    it('el scroll reinicia la espera y recoge una llamada en curso', () => {
      render(<ContactFab />);
      scrollTo(1000);
      wait(NUDGE_IDLE_MS - 1000);
      scrollTo(1100);
      wait(2000); // 2 s desde el último scroll: aún no
      expect(getFab()).toHaveAttribute('data-nudge', 'false');
      wait(NUDGE_IDLE_MS);
      expect(getFab()).toHaveAttribute('data-nudge', 'true');
      scrollTo(1200);
      expect(getFab()).toHaveAttribute('data-nudge', 'false');
    });

    it(`como mucho ${MAX_NUDGES} veces por carga`, () => {
      render(<ContactFab />);
      scrollTo(1000);
      let count = 0;
      for (let i = 0; i < MAX_NUDGES + 2; i += 1) {
        wait(NUDGE_IDLE_MS);
        if (getFab().getAttribute('data-nudge') === 'true') count += 1;
        wait(NUDGE_MS);
      }
      expect(count).toBe(MAX_NUDGES);
    });

    it('deja de insistir cuando el usuario interactúa con el FAB', () => {
      render(<ContactFab />);
      scrollTo(1000);
      fireEvent.pointerEnter(getFab());
      wait(NUDGE_IDLE_MS * 3);
      expect(getFab()).toHaveAttribute('data-nudge', 'false');
    });

    it('nunca con movimiento reducido', () => {
      window.matchMedia = vi.fn().mockReturnValue({ matches: true });
      render(<ContactFab />);
      scrollTo(1000);
      wait(NUDGE_IDLE_MS * 2);
      expect(getFab()).toHaveAttribute('data-nudge', 'false');
    });

    it('no se lanza mientras sigue en el hero', () => {
      render(<ContactFab />);
      wait(NUDGE_IDLE_MS * 2);
      expect(getFab()).toHaveAttribute('data-nudge', 'false');
    });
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
