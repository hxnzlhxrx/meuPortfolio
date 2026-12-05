import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './DevTag.module.css';

/* Devtag </gishikoDev_> — el mismo componente de los otros proyectos (DovelaPortal →
   DigitalConcierge/src/components/layout/DevTag.tsx), portado a JSX + CSS Module. Cambios
   de la adaptación: la vitrina se marca con data-showcase (las clases del módulo van con
   hash) y el nombre accesible pasa por i18n.
   En pantallas táctiles (sin hover) el efecto (trazo 1.5→3px + ondas) se muestra con
   data-showcase:
   1) una vez al llegar a la vista (≥ 8 s entre repeticiones, nunca en bucle);
   2) al tocar: el efecto arranca bajo el dedo y el enlace se abre tras 800 ms para que se vea
      completo. La reapertura repite el clic sobre el mismo enlace, conservando target="_blank"
      y rel. 800 ms queda bajo el límite de WebKit (~1 s) para abrir pestañas tras un gesto.
   Mouse, teclado y clics con modificadores no cambian: abren al instante. */
const DURACION_VITRINA = 2400;
const PAUSA_VITRINA = 8000;
const VENTANA_TOQUE = 800;
const PAUSA_APERTURA = 800;

const LINKTREE = 'https://linktr.ee/gishikoDev';

/**
 * Firma del desarrollador con halo espectral; enlaza al Linktree en una pestaña nueva.
 *
 * @param {object} props
 * @param {string} [props.className] Para colocarla desde el contenedor.
 */
export function DevTag({ className }) {
  const { t } = useTranslation();
  const ref = useRef(null);

  useEffect(() => {
    const link = ref.current;
    if (!link || typeof window.matchMedia !== 'function') return undefined;
    const tactil = window.matchMedia('(hover: none), (pointer: coarse)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let ocultarTimer = 0;
    let abrirTimer = 0;
    let respaldoTimer = 0;
    let ultimaVitrina = -Infinity;
    let ultimoToque = -Infinity;
    let pendiente = false;
    let dejarPasar = false;

    const mostrar = (duracion = DURACION_VITRINA) => {
      window.clearTimeout(ocultarTimer);
      delete link.dataset.showcase;
      void link.offsetWidth; // reinicia las ondas aunque la vitrina ya estuviera puesta
      link.dataset.showcase = '';
      ultimaVitrina = performance.now();
      ocultarTimer = window.setTimeout(() => delete link.dataset.showcase, duracion);
    };

    const limpiar = () => {
      window.clearTimeout(ocultarTimer);
      window.clearTimeout(abrirTimer);
      pendiente = false;
      delete link.dataset.showcase;
    };

    let observer;
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (!tactil.matches || pendiente || !entries[0].isIntersecting) return;
          if (performance.now() - ultimaVitrina < PAUSA_VITRINA) return;
          mostrar();
        },
        { threshold: 0.6 },
      );
      observer.observe(link);
    }

    const onPointerDown = (event) => {
      if (event.pointerType !== 'touch' && event.pointerType !== 'pen') return;
      ultimoToque = performance.now();
      if (!pendiente) mostrar();
    };

    const onClick = (event) => {
      if (dejarPasar) return; // la reapertura programada sigue su curso normal
      const deToque = performance.now() - ultimoToque < VENTANA_TOQUE;
      const conModificador =
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0;
      if (!deToque || conModificador) return;
      event.preventDefault();
      if (pendiente) return; // un segundo toque durante la pausa no abre otra pestaña
      pendiente = true;
      mostrar();
      abrirTimer = window.setTimeout(
        () => {
          pendiente = false;
          let salio = false;
          const marcarSalida = () => {
            salio = true;
          };
          window.addEventListener('blur', marcarSalida, { once: true });
          window.addEventListener('pagehide', marcarSalida, { once: true });
          document.addEventListener('visibilitychange', marcarSalida, { once: true });
          dejarPasar = true;
          link.click();
          dejarPasar = false;
          // Respaldo: si el navegador bloqueó la pestaña nueva, abrir en esta misma pestaña.
          respaldoTimer = window.setTimeout(() => {
            window.removeEventListener('blur', marcarSalida);
            window.removeEventListener('pagehide', marcarSalida);
            document.removeEventListener('visibilitychange', marcarSalida);
            if (!salio && document.visibilityState === 'visible' && document.hasFocus()) {
              window.location.assign(link.href);
            }
          }, 600);
        },
        reducedMotion.matches ? 250 : PAUSA_APERTURA,
      );
    };

    // Al volver de Linktree el efecto no queda pegado.
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') limpiar();
    };

    link.addEventListener('pointerdown', onPointerDown);
    link.addEventListener('click', onClick, true);
    window.addEventListener('pagehide', limpiar);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      observer?.disconnect();
      limpiar();
      window.clearTimeout(respaldoTimer);
      link.removeEventListener('pointerdown', onPointerDown);
      link.removeEventListener('click', onClick, true);
      window.removeEventListener('pagehide', limpiar);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <a
      ref={ref}
      className={[styles.devtag, className].filter(Boolean).join(' ')}
      href={LINKTREE}
      target="_blank"
      rel="me noopener noreferrer"
      data-devtag-link=""
      aria-label={`gishikoDev — Linktree ${t('a11y.opensInNewTab')}`}
    >
      <span className={styles.glow} aria-hidden="true" />
      <span className={styles.ripples} aria-hidden="true" />
      <span className={styles.logo}>&lt;/gishikoDev_&gt; &copy;</span>
      <svg
        className={styles.icon}
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M7 5h8v8" />
        <path d="m15 5-9 9" />
      </svg>
    </a>
  );
}
