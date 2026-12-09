import styles from './Bento.module.css';

/**
 * Tablero de la página de cómic: una columna de bandas a todo el ancho separadas por
 * `--section-space`. Los hijos deben ser `BentoSection`, cada una con su propio bento
 * (12 columnas ≥1024px, 2 ≥600px o 1).
 *
 * @param {object} props
 * @param {string} [props.id]
 * @param {number} [props.tabIndex]
 * @param {import('react').ReactNode} props.children
 */
export function BentoBoard({ id, tabIndex, children }) {
  return (
    <main id={id} tabIndex={tabIndex} className={styles.board}>
      {children}
    </main>
  );
}
