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

/** Segundos de quietud (sin scroll) antes de cada llamada a la acción. */
export const NUDGE_IDLE_MS = 9000;
/** Lo que dura la llamada: etiqueta desplegada mientras el icono se sacude (≥ --fab-nudge). */
export const NUDGE_MS = 2400;
/** Llamadas por carga de página: insiste un poco, sin volverse ruido (y WCAG 2.2.2). */
export const MAX_NUDGES = 3;

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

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
 * - Llamada a la acción: tras NUDGE_IDLE_MS sin scroll se despliega un momento, el icono se
 *   sacude y el cristal late. Como mucho MAX_NUDGES veces; nunca con la pestaña oculta, con
 *   movimiento reducido ni después de que el usuario haya interactuado con el FAB.
 *
 * @param {object} props
 * @param {string} [props.href='#contato'] Ancla de la sección de contacto.
 */
export function ContactFab({ href = '#contato' }) {
  const { t } = useTranslation();
  const [pastHero, setPastHero] = useState(false);
  const [nearContact, setNearContact] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const [nudging, setNudging] = useState(false);
  const fabRef = useRef(null);
  const lastActivity = useRef(0); // lo fijan el scroll y el efecto de la llamada
  const nudgeCount = useRef(0);
  const engaged = useRef(false);

  // Visibilidad tras el hero y pliegue según la dirección del scroll
  useEffect(() => {
    let frame = 0;
    let anchor = window.scrollY;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      lastActivity.current = Date.now();
      setPastHero(y > window.innerHeight * 0.6);
      const delta = y - anchor;
      if (y <= 0) {
        setExpanded(true);
        anchor = y;
      } else if (Math.abs(delta) >= DIRECTION_THRESHOLD) {
        setExpanded(delta < 0);
        setNudging(false); // el scroll manda: la llamada se recoge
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

  /** Pasar el puntero, enfocar o pulsar: ya lo ha visto, no hace falta llamar más su atención. */
  const engage = () => {
    engaged.current = true;
  };

  const press = () => {
    engage();
    setNudging(false); // la animación del latido taparía el hundimiento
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

  // Llamada a la acción: tras NUDGE_IDLE_MS de quietud con el FAB visible. Se reprograma tras
  // cada llamada (nudging vuelve a false) y cuenta la quietud desde ese momento.
  useEffect(() => {
    if (!visible || nudging || engaged.current || nudgeCount.current >= MAX_NUDGES) {
      return undefined;
    }
    if (window.matchMedia?.(REDUCED_MOTION).matches) return undefined;

    lastActivity.current = Date.now();
    let timer = 0;
    const schedule = () => {
      const wait = lastActivity.current + NUDGE_IDLE_MS - Date.now();
      timer = setTimeout(tick, Math.max(0, wait));
    };
    const tick = () => {
      if (engaged.current) return undefined;
      if (Date.now() - lastActivity.current < NUDGE_IDLE_MS) return schedule();
      const fab = fabRef.current;
      if (document.hidden || fab?.matches(':hover, :focus-visible')) {
        lastActivity.current = Date.now();
        return schedule();
      }
      nudgeCount.current += 1;
      return setNudging(true);
    };
    schedule();
    return () => clearTimeout(timer);
  }, [visible, nudging]);

  // Fin de la llamada
  useEffect(() => {
    if (!nudging) return undefined;
    const timer = setTimeout(() => setNudging(false), NUDGE_MS);
    return () => clearTimeout(timer);
  }, [nudging]);

  return (
    <a
      ref={fabRef}
      href={href}
      className={styles.fab}
      data-contact-fab=""
      data-visible={visible}
      data-expanded={expanded}
      data-pressed={pressed}
      data-nudge={visible && nudging}
      aria-hidden={!visible}
      tabIndex={visible ? undefined : -1}
      onPointerEnter={engage}
      onFocus={engage}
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
