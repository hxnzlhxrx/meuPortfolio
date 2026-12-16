import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fillPhaseLeft, finishPreloader } from './finishPreloader.js';
import { PRELOADER_ID, preloaderMarkup } from './preloaderMarkup.js';

const html = document.documentElement;
const overlay = () => document.getElementById(PRELOADER_ID);

/** Página recién cargada: pantalla de carga, #root vacío y la app en pausa (data-boot). */
function boot({ withApp = true } = {}) {
  document.body.innerHTML = `${preloaderMarkup()}<div id="root"></div>`;
  html.dataset.boot = '';
  if (withApp) {
    document.getElementById('root').innerHTML =
      '<header><a data-devtag-link href="#">&lt;/gishikoDev_&gt;</a></header>';
  }
}

/** Animación CSS boot-rise (16 s, retardo 160 ms, fase de llenado hasta el 24 %) en `time` ms. */
const riseAt = (time) => [
  {
    animationName: 'boot-rise',
    currentTime: time,
    effect: {
      getComputedTiming: () => ({ delay: 160, duration: 16000 }),
      getKeyframes: () => [{ computedOffset: 0 }, { computedOffset: 0.24 }, { computedOffset: 1 }],
    },
  },
];

/** Web Animations falsas: apuntan cada llamada con el estado de la página en ese momento. */
function fakeAnimations() {
  const calls = [];
  const animate = vi.fn(function animate(keyframes, options) {
    calls.push({
      element: this,
      keyframes,
      options,
      filled: overlay()?.hasAttribute('data-filled'),
      leaving: overlay()?.hasAttribute('data-leaving'),
      booting: html.hasAttribute('data-boot'),
    });
    return { finished: Promise.resolve() };
  });
  Element.prototype.animate = animate;
  return calls;
}

describe('finishPreloader', () => {
  beforeEach(() => {
    delete Element.prototype.animate;
  });

  afterEach(() => {
    delete Element.prototype.animate;
    delete window.matchMedia;
    delete html.dataset.boot;
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('espera a que la app pinte y luego retira la pantalla y la pausa de la app', async () => {
    boot({ withApp: false });
    const done = finishPreloader({ cap: 1000 });
    await new Promise((resolve) => setTimeout(resolve, 40));
    expect(overlay()).not.toBeNull();
    expect(html).toHaveAttribute('data-boot');

    document.getElementById('root').innerHTML = '<main>app</main>';
    await done;
    expect(overlay()).toBeNull();
    expect(html).not.toHaveAttribute('data-boot');
  });

  it('no espera más del tope aunque la app no llegue a pintar', async () => {
    boot({ withApp: false });
    await finishPreloader({ cap: 30 });
    expect(overlay()).toBeNull();
    expect(html).not.toHaveAttribute('data-boot');
  });

  it('sin pantalla de carga solo quita la pausa de la app', async () => {
    html.dataset.boot = '';
    await finishPreloader({ cap: 30 });
    expect(html).not.toHaveAttribute('data-boot');
  });

  it('llena el agua, pasa a letras blancas y vuela hasta el DevTag del header', async () => {
    boot();
    const calls = fakeAnimations();
    const level = overlay().querySelector('[data-boot-level]');
    const logo = overlay().querySelector('[data-boot-logo]');
    level.style.transform = 'matrix(1, 0, 0, 1, 0, 20)';
    const full = logo.style.getPropertyValue('--boot-full');
    // Logo de 429.75 × 99 px centrado en 1280 × 720; firma del header en (24, 10)
    for (const [key, value] of Object.entries({
      offsetWidth: 429.75,
      offsetHeight: 99,
      offsetLeft: 425.125,
      offsetTop: 310.5,
    })) {
      Object.defineProperty(logo, key, { configurable: true, value });
    }
    const devtag = document.querySelector('header [data-devtag-link]');
    vi.spyOn(devtag, 'getBoundingClientRect').mockReturnValue({
      left: 24,
      top: 10,
      width: 132.25,
      height: 44,
    });

    await finishPreloader({ cap: 1000 });

    const [fill, fade, flight, handoff] = calls;
    expect(fill.element).toBe(level);
    expect(fill.keyframes).toEqual([
      { transform: 'translateY(20px)' },
      { transform: `translateY(${full})` },
    ]);
    expect(fill.filled).toBe(false);

    // El telón se levanta ya con las letras llenas y la app en marcha
    expect(fade.element.hasAttribute('data-boot-backdrop')).toBe(true);
    expect(fade).toMatchObject({ filled: true, leaving: true, booting: false });

    // Escala 143.25 / 429.75 = 1/3; centros: (90.125, 32) − (640, 360)
    expect(flight.element).toBe(logo);
    expect(flight.keyframes.at(-1)).toEqual({
      transform: `translate(${90.125 - 640}px, ${32 - 360}px) scale(${143.25 / 429.75})`,
      opacity: 0,
    });
    expect(handoff.element).toBe(devtag);
    expect(handoff.keyframes.at(-1)).toEqual({ opacity: 1 });

    expect(overlay()).toBeNull();
    expect(html).not.toHaveAttribute('data-boot');
  });

  it('fillPhaseLeft: lo que falta de la fase de llenado visible del agua', () => {
    const level = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    expect(fillPhaseLeft(level)).toBe(0);
    level.getAnimations = () => riseAt(1000);
    expect(fillPhaseLeft(level)).toBe(160 + 3840 - 1000);
    level.getAnimations = () => riseAt(6000);
    expect(fillPhaseLeft(level)).toBe(0);
  });

  it('aunque la app ya esté lista, espera a que el llenado se vea entero', async () => {
    boot();
    const calls = fakeAnimations();
    const level = overlay().querySelector('[data-boot-level]');
    level.style.transform = 'matrix(1, 0, 0, 1, 0, 20)';
    level.getAnimations = () => riseAt(4000 - 120);
    const start = performance.now();
    let filledAt = 0;
    Element.prototype.animate = new Proxy(Element.prototype.animate, {
      apply(target, self, args) {
        if (self === level) filledAt = performance.now();
        return Reflect.apply(target, self, args);
      },
    });

    await finishPreloader({ cap: 1000 });

    expect(calls[0].element).toBe(level);
    expect(filledAt - start).toBeGreaterThanOrEqual(110);
  });

  it('con movimiento reducido llena al instante y se funde, sin vuelo', async () => {
    boot();
    const calls = fakeAnimations();
    window.matchMedia = vi.fn((query) => ({ matches: query.includes('reduce') }));
    const level = overlay().querySelector('[data-boot-level]');
    const full = overlay().querySelector('[data-boot-logo]').style.getPropertyValue('--boot-full');

    await finishPreloader({ cap: 1000 });

    expect(level.style.transform).toBe(`translateY(${full})`);
    expect(calls).toHaveLength(2);
    for (const call of calls) {
      expect(call.keyframes).toEqual([{ opacity: 1 }, { opacity: 0 }]);
    }
    expect(overlay()).toBeNull();
  });
});
