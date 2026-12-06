import styles from './ParallaxLayer.module.css';

/**
 * Plano de profundidad dentro de una viñeta (decorativo). Sus hijos se posicionan
 * respecto a la viñeta como si el plano no existiera. Entra con su viñeta (animación CSS
 * ligada al scroll, solo en la entrada) y, con ratón, se desplaza con el puntero. Sin
 * parallax de scroll ni de inclinación del móvil (retirados 2026-12-06, ADR-0005 enm. 3).
 *
 * Profundidad: > 0 = detrás de la superficie (las tramas: cuanto más lejos, más se
 * desplaza respecto al marco); < 0 = delante (splats: se mueven en sentido contrario).
 * Los goteos no van en un plano: cuelgan del borde de la viñeta.
 *
 * @param {object} props
 * @param {number} [props.depth=1] Entre -1 y 1.
 * @param {import('react').ReactNode} props.children
 */
export function ParallaxLayer({ depth = 1, children }) {
  return (
    <div
      aria-hidden="true"
      className={styles.layer}
      data-depth={depth}
      style={{ '--depth': depth }}
    >
      {children}
    </div>
  );
}
