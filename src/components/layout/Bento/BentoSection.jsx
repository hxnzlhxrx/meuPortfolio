import { useCardStack } from '@/hooks/useCardStack';
import { useInView } from '@/hooks/useInView';
import styles from './Bento.module.css';

/**
 * Sección semántica del bento: un rectángulo del tablero que comparte sus columnas
 * con las celdas (subgrid). Mantiene las anclas del menú (#sobre, #projetos…) y el
 * orden de lectura = orden del DOM. Las animaciones de sus celdas arrancan al entrar
 * en el viewport. En móvil sus celdas forman un mazo apilado (`useCardStack`).
 *
 * @param {object} props
 * @param {string} props.id Ancla (en portugués, compatible con el legacy).
 * @param {string} props.labelledBy ID del heading que nombra la sección.
 * @param {number} [props.span=12] Columnas que ocupa en escritorio (de 12).
 * @param {number} [props.spanXl] Columnas desde 1280 px (por defecto, `span`).
 * @param {import('react').ReactNode} props.children Celdas (`BentoCell`).
 */
export function BentoSection({ id, labelledBy, span = 12, spanXl, children }) {
  const [ref, inView] = useInView({ threshold: 0.1 });
  useCardStack(ref);

  return (
    <section
      ref={ref}
      id={id}
      aria-labelledby={labelledBy}
      className={styles.section}
      data-inview={inView}
      style={{ '--span-lg': span, '--span-xl': spanXl ?? span }}
    >
      {children}
    </section>
  );
}
