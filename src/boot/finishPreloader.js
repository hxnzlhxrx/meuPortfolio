import { PRELOADER_ID } from './preloaderMarkup.js';

/* Salida de la pantalla de carga (preloaderMarkup.js + preloader.css). main.jsx la llama tras
   montar la app. Cuando la app pintó y sus fuentes están listas (como mucho READY_CAP ms) y el
   agua terminó su fase de llenado visible (la primera de boot-rise, ~2.4 s: aunque la app
   cargue antes, el llenado se ve entero), el agua llega al 100 %, las letras pasan al blanco
   de la firma y el logo vuela hasta el DevTag del header mientras el fondo se desvanece: el
   relevo deja la firma en su sitio. Con movimiento reducido: sin esperas, llenado instantáneo
   y un fundido.
   Pase lo que pase (error, sin Web Animations, pestaña oculta) termina retirando la pantalla
   y html[data-boot], que mantiene en pausa las animaciones de entrada de la app. */

export const READY_CAP = 2500;
const FILL_MS = 520;
const SETTLE_MS = 160;
const FLIGHT_MS = 680;
const FADE_MS = 520;
const REDUCED_FADE_MS = 240;
const EASE_IN_OUT = 'cubic-bezier(0.65, 0, 0.35, 1)';
/** Lo que sobresale el anillo del DevTag (.glow) a cada lado del enlace, en px. */
const RING_OUTSET = 5.5;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const nextFrame = (win) =>
  new Promise((resolve) => {
    if (typeof win.requestAnimationFrame === 'function') win.requestAnimationFrame(() => resolve());
    else setTimeout(resolve, 16);
  });

/** La app ya pintó (#root tiene contenido) y sus fuentes de la primera vista están cargadas. */
async function appReady(doc, win, isCancelled) {
  const root = doc.getElementById('root');
  while (root && !root.firstElementChild && !isCancelled()) await nextFrame(win);
  // Fuerza el layout: así se piden ya las fuentes que usa la primera vista
  void doc.body?.offsetHeight;
  await doc.fonts?.ready;
  await nextFrame(win);
}

/** Desplazamiento vertical actual del agua (la animación CSS lo deja a medio camino). */
function currentLevel(level, win) {
  const match = /matrix\(([^)]+)\)/.exec(win.getComputedStyle(level).transform);
  const parts = match?.[1].split(',').map(Number);
  return parts?.length === 6 && Number.isFinite(parts[5]) ? parts[5] : null;
}

/**
 * ms que faltan para que la animación CSS del agua (boot-rise) termine su fase de llenado
 * visible: retardo + la duración hasta su segundo fotograma clave. Se lee de la propia
 * animación, así que basta con ajustar preloader.css.
 */
export function fillPhaseLeft(level) {
  const rise = level.getAnimations?.().find((animation) => animation.animationName === 'boot-rise');
  const timing = rise?.effect?.getComputedTiming?.();
  const keyframe = rise?.effect?.getKeyframes?.()[1];
  if (!rise || typeof rise.currentTime !== 'number' || !timing || !keyframe) return 0;
  const end = timing.delay + timing.duration * keyframe.computedOffset;
  return Math.max(0, end - rise.currentTime);
}

/** Transformación que lleva el logo (caja del anillo) sobre el anillo del DevTag del header. */
function flightTo(logo, doc) {
  const target = doc.querySelector('header [data-devtag-link]');
  const rect = target?.getBoundingClientRect();
  if (!rect || rect.width === 0 || logo.offsetWidth === 0) return { target: null, transform: null };
  const scale = (rect.width + RING_OUTSET * 2) / logo.offsetWidth;
  const dx = rect.left + rect.width / 2 - (logo.offsetLeft + logo.offsetWidth / 2);
  const dy = rect.top + rect.height / 2 - (logo.offsetTop + logo.offsetHeight / 2);
  return { target, transform: `translate(${dx}px, ${dy}px) scale(${scale})` };
}

async function playExit(overlay, doc, win) {
  const html = doc.documentElement;
  const level = overlay.querySelector('[data-boot-level]');
  const logo = overlay.querySelector('[data-boot-logo]');
  const backdrop = overlay.querySelector('[data-boot-backdrop]');
  const style = win.getComputedStyle(overlay);
  const canAnimate =
    typeof overlay.animate === 'function' &&
    doc.visibilityState !== 'hidden' &&
    style.display !== 'none' &&
    style.visibility !== 'hidden' &&
    level &&
    logo &&
    backdrop;
  if (!canAnimate) return;
  const reduce = win.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;

  // 1) Que se vea el llenado entero; después, agua al 100 % desde donde la dejó el CSS
  if (!reduce) await wait(fillPhaseLeft(level));
  const full =
    win.getComputedStyle(logo).getPropertyValue('--boot-full').trim() ||
    logo.style.getPropertyValue('--boot-full').trim();
  const from = currentLevel(level, win);
  level.style.animation = 'none';
  level.style.transform = `translateY(${full})`;
  if (!reduce && from !== null && full) {
    await level.animate(
      [{ transform: `translateY(${from}px)` }, { transform: `translateY(${full})` }],
      { duration: FILL_MS, easing: 'cubic-bezier(0.45, 0, 0.25, 1)' },
    ).finished;
  }

  // 2) Letras blancas y gota (CSS), un instante para que se lean llenas
  overlay.dataset.filled = '';
  await wait(reduce ? 0 : SETTLE_MS);

  // 3) Se levanta el telón: arrancan las entradas de la app y el logo vuela al header
  delete html.dataset.boot;
  overlay.dataset.leaving = '';
  const fade = backdrop.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: reduce ? REDUCED_FADE_MS : FADE_MS,
    easing: 'ease',
    fill: 'forwards',
  });
  const { target, transform } = reduce ? {} : flightTo(logo, doc);
  const flight = transform
    ? logo.animate(
        [
          { transform: 'none', opacity: 1 },
          { transform, opacity: 1, offset: 0.78 },
          { transform, opacity: 0 },
        ],
        { duration: FLIGHT_MS, easing: EASE_IN_OUT, fill: 'forwards' },
      )
    : logo.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: reduce ? REDUCED_FADE_MS : FADE_MS,
        easing: 'ease',
        fill: 'forwards',
      });
  // Relevo: la firma real aparece justo cuando el logo aterriza encima
  target?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.72 }, { opacity: 1 }], {
    duration: FLIGHT_MS,
    easing: 'linear',
  });
  await Promise.all([fade.finished, flight.finished]);
}

/**
 * Retira la pantalla de carga cuando la app está lista.
 *
 * @param {object} [options]
 * @param {Document} [options.doc=document]
 * @param {Window} [options.win=window]
 * @param {number} [options.cap=READY_CAP] Espera máxima (ms) a la app y sus fuentes.
 * @returns {Promise<void>}
 */
export async function finishPreloader({ doc = document, win = window, cap = READY_CAP } = {}) {
  const overlay = doc.getElementById(PRELOADER_ID);
  try {
    if (!overlay) return;
    let cancelled = false;
    await Promise.race([
      appReady(doc, win, () => cancelled),
      wait(cap).then(() => {
        cancelled = true;
      }),
    ]);
    cancelled = true;
    await playExit(overlay, doc, win);
  } catch {
    // La pantalla de carga nunca debe bloquear la página: se retira igual (finally)
  } finally {
    overlay?.remove();
    delete doc.documentElement.dataset.boot;
  }
}
