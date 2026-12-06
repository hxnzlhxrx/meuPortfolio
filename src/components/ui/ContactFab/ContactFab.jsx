import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/ui/Icon/Icon.jsx';
import styles from './ContactFab.module.css';

/** Píxeles de scroll en una dirección antes de plegar/desplegar la etiqueta (evita parpadeos). */
const DIRECTION_THRESHOLD = 8;

/**
 * Tiempo mínimo (ms) que el FAB se queda "pulsado" aunque el toque sea instantáneo, para que
 * el hundimiento llegue a verse antes del rebote. Algo más que --fab-press-in (200 ms).
 */
const MIN_PRESS_MS = 240;

/**
 * FAB de contacto (MD3 Expressive): extendido con icono + "Fale comigo", lleva a la sección
 * de contacto. Mismo cristal de tinta que el nav, la tarjeta de idiomas y el BackToTop.
 * - Aparece al dejar atrás el hero (que ya tiene su propio botón de contacto).
 * - Al bajar se pliega a solo el icono; al subir (o con hover/foco) vuelve a extenderse.
 * - Se oculta cuando la sección de contacto o el footer están en pantalla.
 * - Entrada, pliegue y cambio de forma con resorte elástico. Siempre cuadrado-redondeado:
 *   crece un poco al pasar el puntero y al pulsar se hunde y redondea más las esquinas; el
 *   estado pulsado dura al menos MIN_PRESS_MS y al soltar vuelve con un resorte largo.
 *   Con movimiento reducido, sin rebote ni cambio de forma.
 *
 * @param {object} props
 * @param {string} [props.href='#contato'] Ancla de la sección de contacto.
 */
export function ContactFab({ href = '#contato' }) {
  const { t } = useTranslation();
  const [pastHero, setPastHero] = useState(false);
  const [nearContact, setNearContact] = useState(false);
  const [expanded, setExpanded] = useState(true);

  // Visibilidad tras el hero y pliegue según la dirección del scroll
  useEffect(() => {
    let frame = 0;
    let anchor = window.scrollY;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setPastHero(y > window.innerHeight * 0.6);
      const delta = y - anchor;
      if (y <= 0) {
        setExpanded(true);
        anchor = y;
      } else if (Math.abs(delta) >= DIRECTION_THRESHOLD) {
        setExpanded(delta < 0);
        anchor = y;
      }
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

  // Oculto mientras la sección de contacto o el pie están en pantalla
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const targets = [document.querySelector(href), document.querySelector('footer')].filter(
      Boolean,
    );
    if (!targets.length) return undefined;
    const showing = new Set();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) showing.add(entry.target);
        else showing.delete(entry.target);
      }
      setNearContact(showing.size > 0);
    });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [href]);

  // Estado pulsado con duración mínima: un toque rápido no corta la animación de hundirse
  const [pressed, setPressed] = useState(false);
  const pressStart = useRef(null);
  const releaseTimer = useRef(0);

  useEffect(() => () => clearTimeout(releaseTimer.current), []);

  const press = () => {
    clearTimeout(releaseTimer.current);
    pressStart.current = performance.now();
    setPressed(true);
  };

  const release = () => {
    if (pressStart.current === null) return;
    const remaining = MIN_PRESS_MS - (performance.now() - pressStart.current);
    pressStart.current = null;
    clearTimeout(releaseTimer.current);
    releaseTimer.current = setTimeout(() => setPressed(false), Math.max(0, remaining));
  };

  const onKeyDown = (event) => {
    // Solo Enter: en un enlace el espacio desplaza la página, no lo activa
    if (event.key === 'Enter' && !event.repeat) press();
  };

  const visible = pastHero && !nearContact;

  return (
    <a
      href={href}
      className={styles.fab}
      data-contact-fab=""
      data-visible={visible}
      data-expanded={expanded}
      data-pressed={pressed}
      aria-hidden={!visible}
      tabIndex={visible ? undefined : -1}
      onPointerDown={press}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={release}
      onKeyDown={onKeyDown}
      onKeyUp={release}
      onBlur={release}
    >
      <Icon name="message" size={28} className={styles.icon} strokeWidth={2.5} />
      <span className={styles.label}>
        <span className={styles.labelText}>{t('fab.contact')}</span>
      </span>
    </a>
  );
}
