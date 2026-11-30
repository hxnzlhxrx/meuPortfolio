/**
 * Parallax por inclinación del móvil (DeviceOrientationEvent), exclusivo de móvil.
 *
 * Un único listener para toda la página escribe `--gx` / `--gy` (−1…1) en <html>;
 * los `ParallaxLayer` los combinan con su profundidad. El "cero" se recalibra poco a
 * poco a la postura en la que se sostiene el teléfono, así que solo cuenta el gesto.
 *
 * Estados: idle → unsupported | waiting → active | needs-permission → active | denied
 * - iOS 13+ exige `DeviceOrientationEvent.requestPermission()` desde un gesto.
 * - Requiere contexto seguro (HTTPS): por HTTP los navegadores no envían eventos.
 */

/** Solo pantallas táctiles sin hover (móvil) y sin preferencia de movimiento reducido. */
export const MOBILE_MOTION_QUERY =
  '(hover: none) and (pointer: coarse) and (prefers-reduced-motion: no-preference)';

/** Grados de inclinación que corresponden al desplazamiento máximo. */
const RANGE_DEG = 18;
/** Velocidad con la que el "cero" sigue a la postura (0…1 por evento). */
const RECENTER = 0.02;
/** Si en este tiempo no llega ningún evento y hay API de permiso, se pide permiso. */
const PERMISSION_WAIT_MS = 1000;

let state = 'idle';
const listeners = new Set();
let base = null;
let frame = 0;
let waitTimer;
let latest = { x: 0, y: 0 };

function setState(next) {
  if (state === next) return;
  state = next;
  listeners.forEach((fn) => fn());
}

const clamp = (n) => Math.max(-1, Math.min(1, n));

function screenAngle() {
  const angle = window.screen?.orientation?.angle ?? window.orientation ?? 0;
  return ((angle % 360) + 360) % 360;
}

function write() {
  frame = 0;
  const root = document.documentElement;
  root.style.setProperty('--gx', latest.x.toFixed(3));
  root.style.setProperty('--gy', latest.y.toFixed(3));
}

function onOrientation(event) {
  const { beta, gamma } = event;
  if (beta == null || gamma == null) return;
  clearTimeout(waitTimer);
  setState('active');

  // Ejes de pantalla según la orientación (vertical / apaisado)
  let x = gamma;
  let y = beta;
  const angle = screenAngle();
  if (angle === 90) [x, y] = [beta, -gamma];
  else if (angle === 270) [x, y] = [-beta, gamma];
  else if (angle === 180) [x, y] = [-gamma, -beta];

  if (!base) base = { x, y };
  base.x += (x - base.x) * RECENTER;
  base.y += (y - base.y) * RECENTER;

  latest = { x: clamp((x - base.x) / RANGE_DEG), y: clamp((y - base.y) / RANGE_DEG) };
  if (!frame) frame = requestAnimationFrame(write);
}

function listen() {
  window.addEventListener('deviceorientation', onOrientation);
}

/** @returns {string} Estado actual. */
export function getDeviceTiltState() {
  return state;
}

/** @param {() => void} fn @returns {() => void} */
export function subscribeDeviceTilt(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/**
 * Arranca el parallax por inclinación si el dispositivo es móvil y lo soporta.
 * @returns {() => void} Detiene y limpia (idempotente).
 */
export function startDeviceTilt() {
  if (state !== 'idle') return stopDeviceTilt;
  const supported =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia(MOBILE_MOTION_QUERY).matches &&
    typeof window.DeviceOrientationEvent !== 'undefined';

  if (!supported) {
    setState('unsupported');
    return stopDeviceTilt;
  }

  // Se escucha siempre: si el permiso ya estaba concedido (o no hace falta), llegan eventos
  listen();
  setState('waiting');
  if (typeof window.DeviceOrientationEvent.requestPermission === 'function') {
    waitTimer = setTimeout(() => {
      if (state === 'waiting') setState('needs-permission');
    }, PERMISSION_WAIT_MS);
  }
  return stopDeviceTilt;
}

/** Pide permiso (iOS). Debe llamarse desde un gesto del usuario (click/tap). */
export async function requestDeviceTilt() {
  try {
    const result = await window.DeviceOrientationEvent.requestPermission();
    setState(result === 'granted' ? 'waiting' : 'denied');
  } catch {
    setState('denied');
  }
}

export function stopDeviceTilt() {
  if (typeof window !== 'undefined') {
    window.removeEventListener('deviceorientation', onOrientation);
    cancelAnimationFrame(frame);
    document.documentElement.style.removeProperty('--gx');
    document.documentElement.style.removeProperty('--gy');
  }
  clearTimeout(waitTimer);
  frame = 0;
  base = null;
  setState('idle');
}
