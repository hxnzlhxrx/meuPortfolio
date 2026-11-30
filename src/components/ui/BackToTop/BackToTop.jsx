import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './BackToTop.module.css';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

/**
 * Botón flotante "volver arriba" (todos los tamaños; 56 px en escritorio): cristal
 * de tinta translúcido con desenfoque y solo la flecha. Aparece tras bajar una
 * pantalla; al pulsarlo sube y lleva el foco al inicio del contenido.
 *
 * @param {object} props
 * @param {string} [props.focusTarget='#conteudo'] Elemento (tabIndex -1) que recibe el foco.
 */
export function BackToTop({ focusTarget = '#conteudo' }) {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setVisible(window.scrollY > window.innerHeight);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const goTop = () => {
    const reduced = window.matchMedia?.(REDUCED_MOTION).matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    document.querySelector(focusTarget)?.focus({ preventScroll: true });
  };

  return (
    <button
      type="button"
      className={styles.button}
      data-visible={visible}
      aria-label={t('a11y.backToTop')}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      onClick={goTop}
    >
      <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" className={styles.icon}>
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
