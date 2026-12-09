import { useCardStack } from '@/hooks/useCardStack';
import { useInView } from '@/hooks/useInView';
import styles from './Bento.module.css';

/**
 * Sección semántica del bento: una banda horizontal a todo el ancho con su propio bento
 * (12 columnas en escritorio; en ≥ 64em se lee como una losa con juntas). Mantiene las
 * anclas del menú (#sobre, #projetos…) y el orden de lectura = orden del DOM. Las animaciones de sus celdas arrancan al entrar
 * en el viewport. En móvil sus celdas forman un mazo apilado (`useCardStack`).
 *
 * @param {object} props
 * @param {string} props.id Ancla (en portugués, compatible con el legacy).
 * @param {string} props.labelledBy ID del heading que nombra la sección.
 * @param {import('react').ReactNode} props.children Celdas (`BentoCell`).
 */
export function BentoSection({ id, labelledBy, children }) {
  const [ref, inView] = useInView({ threshold: 0.1 });
  useCardStack(ref);

  return (
    <section
      ref={ref}
      id={id}
      aria-labelledby={labelledBy}
      className={styles.section}
      data-inview={inView}
    >
      {children}
    </section>
  );
}
