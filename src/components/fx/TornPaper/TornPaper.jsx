import { buildPaper } from './tear.js';
import styles from './TornPaper.module.css';

/**
 * Pieza de papel rasgado (wheatpaste): el color termina en un borde irregular, queda
 * una franja blanca de fibra de grosor variable y salen capilares del desgarro.
 * Las tres capas son deterministas (misma semilla → mismo borde). Solo para 3–5
 * piezas sueltas por página (ADR-0004, enmienda 1).
 *
 * El contenedor pone la sombra dura (`--torn-shadow`), que sigue el borde y los capilares.
 * El elemento necesita al menos `--torn-strip` de relleno en el lado rasgado.
 *
 * @param {object} props
 * @param {'div'|'p'|'span'} [props.as='div']
 * @param {'bottom'|'sides'} [props.edges='bottom']
 * @param {number} [props.seed=1]
 * @param {string} [props.className] Clase del papel (color, relleno…).
 * @param {string} [props.wrapClassName] Clase del contenedor (posición, rotación, sombra).
 * @param {import('react').ReactNode} props.children
 */
export function TornPaper({
  as: Tag = 'div',
  edges = 'bottom',
  seed = 1,
  className,
  wrapClassName,
  children,
  ...rest
}) {
  const paper = buildPaper(edges, seed);

  return (
    <div className={[styles.wrap, wrapClassName].filter(Boolean).join(' ')}>
      <Tag
        className={[styles.paper, className].filter(Boolean).join(' ')}
        style={{
          WebkitMaskImage: paper.mask.image,
          maskImage: paper.mask.image,
          WebkitMaskSize: paper.mask.size,
          maskSize: paper.mask.size,
          WebkitMaskPosition: paper.mask.position,
          maskPosition: paper.mask.position,
        }}
        {...rest}
      >
        {children}
      </Tag>
      {paper.sides.map((side) => (
        <svg
          key={side.side}
          aria-hidden="true"
          focusable="false"
          className={styles.edge}
          data-side={side.side}
          viewBox={side.viewBox}
          preserveAspectRatio="none"
        >
          <path className={styles.band} d={side.band} />
          <path className={styles.fibers} d={side.strong} />
          <path className={styles.fibersFaint} d={side.faint} />
        </svg>
      ))}
    </div>
  );
}
