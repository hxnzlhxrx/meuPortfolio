import { usePointerParallax } from '@/hooks/usePointerParallax.js';
import styles from './Bento.module.css';

/**
 * Viñeta del bento: superficie y color protagonista propios de la paleta, ligera inclinación que se
 * endereza con hover/foco y entrada ligada al scroll (sin scroll-driven animations o con
 * movimiento reducido, entrada en cascada). En móvil es una carta del mazo apilado de su
 * sección (ver BentoSection). Es una "ventana" a una escena: sus
 * `ParallaxLayer` (en `decoration`) se desplazan con el scroll y con el puntero.
 *
 * @param {object} props
 * @param {'div'|'article'|'aside'} [props.as='div']
 * @param {'paper'|'ink'|'accent'|'lime'|'orange'|'purple'} [props.tone='paper']
 * @param {'red'|'lime'|'orange'|'purple'|'ink'} [props.pop='red'] Color protagonista de la viñeta (ADR-0006).
 * @param {number} [props.span=12] Columnas en escritorio (dentro de su sección).
 * @param {number} [props.spanXl] Columnas desde 1280 px (por defecto, `span`).
 * @param {number} [props.rows=1] Filas en escritorio.
 * @param {1|2} [props.spanMd=2] Columnas en tablet (de 2).
 * @param {number} [props.tilt=0] Grados (±1 recomendado).
 * @param {number} [props.index=0] Orden en la cascada de entrada.
 * @param {import('react').ReactNode} [props.decoration] Capas FX (aria-hidden) detrás del contenido.
 * @param {string} [props.className]
 * @param {import('react').ReactNode} props.children
 */
export function BentoCell({
  as: Tag = 'div',
  tone = 'paper',
  pop = 'red',
  span = 12,
  spanXl,
  rows = 1,
  spanMd = 2,
  tilt = 0,
  index = 0,
  decoration,
  className,
  children,
  ...rest
}) {
  const { ref, onPointerMove, onPointerLeave } = usePointerParallax();

  return (
    <Tag
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={[styles.cell, 'fx-grain', className].filter(Boolean).join(' ')}
      // Marca de viñeta: la usan el mazo móvil (useCardStack) y el carril de Projetos
      data-cell=""
      data-tone={tone}
      data-pop={pop}
      style={{
        '--span-lg': span,
        // Siempre explícito: si no, heredaría el --span-xl de su sección
        '--span-xl': spanXl ?? span,
        '--rows-lg': rows,
        '--span-md': spanMd,
        '--tilt': `${tilt}deg`,
        '--i': index,
      }}
      {...rest}
    >
      {decoration}
      <div className={styles.body}>{children}</div>
    </Tag>
  );
}
