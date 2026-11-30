import { useEffect, useRef, useState } from 'react';

/**
 * Indica si un elemento ha entrado en el viewport (IntersectionObserver).
 * Sin soporte de IntersectionObserver (p. ej. jsdom, navegadores antiguos) devuelve `true`
 * para que el contenido nunca quede oculto.
 *
 * @param {{ threshold?: number, once?: boolean, rootMargin?: string }} [options]
 * @returns {[import('react').RefObject<HTMLElement>, boolean]}
 */
export function useInView({ threshold = 0.15, once = true, rootMargin = '0px' } = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold, once, rootMargin]);

  return [ref, inView];
}
