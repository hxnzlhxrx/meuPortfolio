import { useEffect } from 'react';

/**
 * Datos del mazo apilado en móvil (Bento.module.css): a cada viñeta (`[data-cell]`) de la sección le
 * escribe su posición (`--stack-i`) y su alto (`--cell-h`, en px). Con ellos el CSS decide
 * dónde se pega cada carta y cuánto asoma la anterior; las cartas más altas que la pantalla
 * se pegan por su borde inferior. Cada carta recibe además el alto de la anterior (`--prev-h`):
 * con él el CSS le da un alto mínimo para que la tape entera aunque tenga menos contenido.
 * El alto se actualiza con ResizeObserver (imágenes que
 * cargan, cambio de idioma, giro del móvil). Sin ResizeObserver solo escribe la posición.
 *
 * @param {import('react').RefObject<HTMLElement>} ref Sección que contiene las cartas.
 */
export function useCardStack(ref) {
  useEffect(() => {
    const section = ref.current;
    if (!section) return undefined;

    // Viñetas de la sección, aunque vayan dentro de envoltorios `display: contents`
    // (el carril horizontal de Projetos)
    const cards = [...section.querySelectorAll('[data-cell]')];
    cards.forEach((card, i) => card.style.setProperty('--stack-i', String(i)));

    if (typeof ResizeObserver === 'undefined') return undefined;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        // borderBoxSize: alto real sin transform (la entrada escala la carta)
        const height = entry.borderBoxSize?.[0]?.blockSize ?? entry.target.offsetHeight;
        const px = `${Math.round(height)}px`;
        entry.target.style.setProperty('--cell-h', px);
        // La siguiente carta necesita este alto para taparla entera (min-height del mazo)
        const next = cards[cards.indexOf(entry.target) + 1];
        next?.style.setProperty('--prev-h', px);
      }
    });
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [ref]);
}
