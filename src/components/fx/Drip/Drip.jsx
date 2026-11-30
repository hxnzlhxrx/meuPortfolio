import { useId } from 'react';
import { DRIP_VIEWBOX, getDrip } from './dripShape.js';
import styles from './Drip.module.css';

/**
 * Pintura goteada que cuelga del borde superior de una celda (decorativa): franja
 * ondulada y goteos que terminan en gota. Cae una vez al aparecer y
 * se alarga con hover/foco de la celda. `slice` evita deformar las gotas.
 *
 * @param {object} props
 * @param {'a'|'b'} [props.shape='a']
 * @param {'accent'|'ink'|'paper'} [props.color='accent']
 */
export function Drip({ shape = 'a', color = 'accent' }) {
  const drip = getDrip(shape);
  const gradId = `drip${useId().replace(/[^\w-]/g, '')}`;

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      data-fx=""
      viewBox={DRIP_VIEWBOX}
      preserveAspectRatio="xMidYMin slice"
      className={styles.drip}
      data-color={color}
    >
      <defs>
        <radialGradient id={gradId} gradientUnits="userSpaceOnUse" cx="280" cy="-20" r="820">
          <stop offset="0" className={styles.stopLight} />
          <stop offset="0.5" className={styles.stopBase} />
          <stop offset="1" className={styles.stopDeep} />
        </radialGradient>
      </defs>
      <g className={styles.paint} style={{ fill: `url(#${gradId})` }}>
        {drip.pieces.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    </svg>
  );
}
