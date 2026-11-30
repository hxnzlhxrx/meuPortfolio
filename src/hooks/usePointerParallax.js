import { useCallback, useEffect, useRef } from 'react';

const QUERY = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

/**
 * Escribe la posición del puntero sobre un elemento como `--px` / `--py` (−1…1)
 * para que sus `ParallaxLayer` reaccionen. Sin re-renders: escribe estilos con
 * requestAnimationFrame. Inactivo en pantallas táctiles y con movimiento reducido.
 *
 * @returns {{ ref: import('react').RefObject<HTMLElement>, onPointerMove: (e: PointerEvent) => void, onPointerLeave: () => void }}
 */
export function usePointerParallax() {
  const ref = useRef(null);
  const frame = useRef(0);
  const enabled = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const media = window.matchMedia(QUERY);
    const update = () => {
      enabled.current = media.matches;
    };
    update();
    media.addEventListener?.('change', update);
    return () => {
      media.removeEventListener?.('change', update);
      cancelAnimationFrame(frame.current);
    };
  }, []);

  const onPointerMove = useCallback((event) => {
    const el = ref.current;
    if (!enabled.current || !el) return;
    const { clientX, clientY } = event;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const box = el.getBoundingClientRect();
      const px = ((clientX - box.left) / box.width) * 2 - 1;
      const py = ((clientY - box.top) / box.height) * 2 - 1;
      el.style.setProperty('--px', px.toFixed(3));
      el.style.setProperty('--py', py.toFixed(3));
    });
  }, []);

  const onPointerLeave = useCallback(() => {
    const el = ref.current;
    cancelAnimationFrame(frame.current);
    if (!el) return;
    el.style.removeProperty('--px');
    el.style.removeProperty('--py');
  }, []);

  return { ref, onPointerMove, onPointerLeave };
}
