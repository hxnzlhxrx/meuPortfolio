import styles from './Bento.module.css';

/**
 * Tablero de la página de cómic: grid de 12 columnas (≥1024px), 2 (≥600px) o 1.
 * Los hijos deben ser `BentoSection`. El fondo de tinta entre celdas forma los canales.
 *
 * @param {object} props
 * @param {string} [props.id]
 * @param {number} [props.tabIndex]
 * @param {import('react').ReactNode} props.children
 */
export function BentoBoard({ id, tabIndex, children }) {
  return (
    <main id={id} tabIndex={tabIndex} className={`container ${styles.board}`}>
      {children}
    </main>
  );
}
