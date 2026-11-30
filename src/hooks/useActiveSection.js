import { useEffect, useState } from 'react';

/** Franja horizontal en el centro del viewport: la sección que la cruza es la activa. */
const BAND = '-45% 0px -50% 0px';

/**
 * Devuelve el id de la sección que cruza el centro del viewport.
 *
 * En el bento hay secciones lado a lado (Sobre + Habilidades, Formação + Contato) que
 * cruzan la franja a la vez: gana la que el usuario eligió por última vez en la nav
 * (hash de la URL) y, si no, la primera en orden de lectura. Si ninguna cruza la franja
 * (huecos entre filas) se mantiene la anterior para no parpadear.
 * Sin IntersectionObserver (jsdom, navegadores antiguos) devuelve `null`.
 *
 * @param {string[]} ids ids de sección en orden de lectura (incluir el Hero para que,
 *   arriba del todo, ningún enlace de la nav quede marcado)
 * @returns {string | null}
 */
export function useActiveSection(ids) {
  const [active, setActive] = useState(null);
  const key = ids.join('|');

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const sectionIds = key.split('|');
    const inBand = new Set();
    let preferred = window.location.hash.slice(1) || null;

    const pick = () => {
      const candidates = sectionIds.filter((id) => inBand.has(id));
      if (candidates.length === 0) return;
      setActive(candidates.includes(preferred) ? preferred : candidates[0]);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) inBand.add(entry.target.id);
          else inBand.delete(entry.target.id);
        }
        pick();
      },
      { rootMargin: BAND },
    );

    for (const id of sectionIds) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }

    const onHashChange = () => {
      preferred = window.location.hash.slice(1) || null;
      pick();
    };
    window.addEventListener('hashchange', onHashChange);

    return () => {
      observer.disconnect();
      window.removeEventListener('hashchange', onHashChange);
    };
  }, [key]);

  return active;
}
