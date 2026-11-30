import { useId } from 'react';
import { getSplat, SPLAT_VIEWBOX } from './splatShape.js';
import styles from './Splat.module.css';

/**
 * Salpicadura de pintura líquida (decorativa): charco, brazos viscosos con gota,
 * chorreones, gotas en lágrima, rocío y brillo húmedo. Cae con un rebote al final
 * de la cascada del bento. Se posiciona desde la celda con `style` o `className`.
 *
 * @param {object} props
 * @param {'a'|'b'|'c'} [props.shape='a']
 * @param {'accent'|'ink'|'paper'} [props.color='accent']
 * @param {string} [props.size='220px']
 * @param {number} [props.rotate=0] Grados. No rotan el brillo (luz arriba) ni los chorreones (gravedad).
 * @param {import('react').CSSProperties} [props.style]
 * @param {string} [props.className]
 */
export function Splat({
  shape = 'a',
  color = 'accent',
  size = '220px',
  rotate = 0,
  style,
  className,
}) {
  const splat = getSplat(shape);
  const gradId = `splat${useId().replace(/[^\w-]/g, '')}`;
  const paint = { fill: `url(#${gradId})` };

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      data-fx=""
      viewBox={SPLAT_VIEWBOX}
      className={[styles.splat, className].filter(Boolean).join(' ')}
      data-color={color}
      style={{ '--size': size, ...style }}
    >
      {/* Degradado radial amplio: luz arriba a la izquierda, subtono profundo abajo */}
      <defs>
        <radialGradient id={gradId} gradientUnits="userSpaceOnUse" cx="80" cy="70" r="200">
          <stop offset="0" className={styles.stopLight} />
          <stop offset="0.5" className={styles.stopBase} />
          <stop offset="1" className={styles.stopDeep} />
        </radialGradient>
      </defs>
      {/* Una <path> por pieza: se superponen sin restarse (sin huecos por el sentido de giro) */}
      <g className={styles.paint} style={paint} transform={`rotate(${rotate} 120 120)`}>
        {splat.paint.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      {/* Los chorreones no rotan: la gravedad siempre tira hacia abajo */}
      <g className={styles.paint} style={paint}>
        {splat.runs.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      <path className={styles.shine} d={splat.shine} />
      <path
        className={styles.shineDots}
        d={splat.shineDots}
        transform={`rotate(${rotate} 120 120)`}
      />
    </svg>
  );
}
