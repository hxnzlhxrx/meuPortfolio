import { useEffect } from 'react';

/**
 * Carril horizontal de Projetos (Projects.module.css): la tira se desplaza con una animación
 * ligada al scroll vertical, así que una viñeta puede estar fuera de la pantalla aunque la
 * página esté en el carril. Cuando el foco de teclado entra en una viñeta que no se ve
 * entera, se lleva el scroll vertical al punto en que esa viñeta queda centrada (WCAG
 * 2.4.11, foco no oculto). Solo actúa con el carril activo (`.rail` deja de ser
 * `display: contents`).
 *
 * Correspondencia scroll ↔ desplazamiento: la animación usa el tramo `contain` del carril
 * (más alto que la pantalla): 0 % con su borde superior en lo alto de la ventana y 100 %
 * con el inferior abajo; recorre de 0 a −(ancho de la tira − ancho del carril).
 *
 * @param {import('react').RefObject<HTMLElement>} ref Elemento `.rail`.
 */
export function useRailFocus(ref) {
  useEffect(() => {
    const rail = ref.current;
    if (!rail) return undefined;

    let frame = 0;

    const onFocusIn = (event) => {
      if (getComputedStyle(rail).display === 'contents') return;
      const card = event.target.closest?.('[data-cell]');
      if (!card || !rail.contains(card)) return;

      cancelAnimationFrame(frame);
      // Tras el desplazamiento que el propio navegador hace al enfocar
      frame = requestAnimationFrame(() => {
        const box = card.getBoundingClientRect();
        if (box.left >= 0 && box.right <= window.innerWidth) return;

        const track = card.parentElement;
        const maxShift = track.offsetWidth - rail.clientWidth;
        const scrollRange = rail.offsetHeight - window.innerHeight;
        if (maxShift <= 0 || scrollRange <= 0) return;

        const shift = card.offsetLeft + card.offsetWidth / 2 - rail.clientWidth / 2;
        const progress = Math.min(Math.max(shift / maxShift, 0), 1);
        const railTop = rail.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: railTop + progress * scrollRange, behavior: 'instant' });
      });
    };

    rail.addEventListener('focusin', onFocusIn);
    return () => {
      cancelAnimationFrame(frame);
      rail.removeEventListener('focusin', onFocusIn);
    };
  }, [ref]);
}
