import { useId } from 'react';
import styles from './BrushStroke.module.css';

/** Trazos predefinidos (viewBox 600×120): curvas suaves con algo de inclinación. */
const PATHS = {
  rise: 'M14 78 C150 44, 340 96, 586 48',
  wave: 'M10 62 C180 92, 380 32, 590 70',
  dip: 'M16 52 C170 96, 360 30, 588 76',
};

/**
 * Pincelada gruesa de color (decorativa). Un filtro SVG de turbulencia deforma
 * el borde del trazo para que parezca brocha seca.
 *
 * @param {object} props
 * @param {'rise'|'wave'|'dip'} [props.shape='rise']
 * @param {number} [props.weight=64] Grosor del trazo en unidades del viewBox (alto 120).
 * @param {boolean} [props.animate=true] Se "pinta" de izquierda a derecha al montar.
 * @param {string} [props.className] Para posicionar el trazo desde el contenedor.
 */
export function BrushStroke({ shape = 'rise', weight = 64, animate = true, className }) {
  const filterId = `brush-${useId().replace(/:/g, '')}`;

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      data-fx=""
      className={[styles.brush, className].filter(Boolean).join(' ')}
      data-animate={animate ? '' : undefined}
      viewBox="0 0 600 120"
      preserveAspectRatio="none"
    >
      <filter id={filterId} x="-10%" y="-40%" width="120%" height="180%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.012 0.55"
          numOctaves="2"
          seed="7"
          result="noise"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="noise"
          scale="22"
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
      <path
        d={PATHS[shape] ?? PATHS.rise}
        className={styles.path}
        strokeWidth={weight}
        fill="none"
        strokeLinecap="round"
        filter={`url(#${filterId})`}
      />
    </svg>
  );
}
