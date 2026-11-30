import { useId, useState } from 'react';
// Fuente exclusiva del grafiti (SIL OFL 1.1, auto-alojada, solo latin) — ver docs/assets.md
import '@fontsource/rubik-burned/latin-400.css';
import { useInView } from '@/hooks/useInView.js';
import { SPRAY_COLORS } from './sprayColors.js';
import styles from './SprayQuote.module.css';

/** Lienzo SVG: el texto ocupa TEXT_LENGTH unidades desde TEXT_X; la lata recorre TRAVEL. */
const WIDTH = 1000;
const TEXT_X = 12;
const TEXT_LENGTH = 900;
const TRAVEL = 950;

/**
 * Frase de cierre pintada con spray. La primera vez que entra en el viewport una lata
 * verde (con el monograma `</gM_>` de gishikoMichi) la "pinta" de izquierda a derecha y
 * desaparece; el texto queda pintado. Después, un "wobble" periódico indica que es
 * interactivo (sin pista visible). Hover/foco: glow suave y el wobble se detiene.
 * Pulsar: alterna los colores de la paleta.
 *
 * Solo se animan `transform` y `opacity` (máscara que escala + lata que se desplaza +
 * wobble); con `prefers-reduced-motion` aparece ya pintada y quieta (regla global de base.css).
 * Es un `<button>`: nombre accesible = la frase + la pista "(cambiar color)", solo para
 * lectores de pantalla.
 *
 * @param {object} props
 * @param {string} props.text Frase (ya traducida).
 * @param {string} props.hint Pista para lectores de pantalla, p. ej. "cambiar color".
 */
export function SprayQuote({ text, hint }) {
  const [ref, inView] = useInView({ threshold: 0.6 });
  const [colorIndex, setColorIndex] = useState(0);
  const uid = useId().replace(/:/g, '');
  const maskId = `spray-mask-${uid}`;
  const sprayId = `spray-fx-${uid}`;
  const glowId = `spray-glow-${uid}`;

  // Tamaño de letra según la longitud: el ajuste de textLength queda pequeño en los 4 idiomas
  const fontSize = Math.min(84, Math.round(TEXT_LENGTH / (text.length * 0.66)));
  const baseline = Math.round(fontSize * 1.2);
  const height = Math.round(fontSize * 1.65);
  const canScale = (fontSize * 1.5) / 100;
  const canY = baseline - fontSize * 0.38 - 30 * canScale;

  const textProps = {
    x: TEXT_X,
    y: baseline,
    fontSize,
    textLength: TEXT_LENGTH,
    lengthAdjust: 'spacingAndGlyphs',
  };

  return (
    <button
      ref={ref}
      type="button"
      className={styles.quote}
      data-drawn={inView}
      data-color={SPRAY_COLORS[colorIndex]}
      onClick={() => setColorIndex((i) => (i + 1) % SPRAY_COLORS.length)}
    >
      <span className="sr-only">
        {text} ({hint})
      </span>
      <svg
        className={styles.svg}
        viewBox={`0 0 ${WIDTH} ${height}`}
        aria-hidden="true"
        focusable="false"
        style={{ '--travel': `${TRAVEL}px` }}
      >
        <defs>
          {/* Spray: bordes rugosos (desplazamiento por ruido) + niebla de pintura alrededor */}
          <filter id={sprayId} x="-5%" y="-30%" width="110%" height="160%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" />
            <feDisplacementMap in="SourceGraphic" scale="4" result="rough" />
            <feGaussianBlur in="rough" stdDeviation="3.5" result="mist" />
            <feComponentTransfer in="mist" result="mistSoft">
              <feFuncA type="linear" slope="0.55" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode in="mistSoft" />
              <feMergeNode in="rough" />
            </feMerge>
          </filter>
          <filter id={glowId} x="-10%" y="-60%" width="120%" height="220%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
          {/* Máscara que se "pinta": un rectángulo que escala en X de 0 a 1 */}
          <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={WIDTH} height={height}>
            <rect
              className={styles.reveal}
              x="0"
              y="0"
              width={TRAVEL}
              height={height}
              fill="#fff"
            />
          </mask>
        </defs>

        <g mask={`url(#${maskId})`}>
          <text className={styles.glow} filter={`url(#${glowId})`} {...textProps}>
            {text}
          </text>
          <text className={styles.text} filter={`url(#${sprayId})`} {...textProps}>
            {text}
          </text>
        </g>

        {/* Lata: .can viaja en X (misma curva que la máscara), .hand balancea y se inclina
            como una mano, y el grupo interior coloca y escala el dibujo */}
        <g className={styles.can}>
          <g className={styles.hand}>
            <g transform={`translate(0 ${canY}) scale(${canScale}) rotate(-12 0 30)`}>
              {/* niebla en la boquilla mientras pinta */}
              <g className={styles.mist}>
                <circle cx="-6" cy="30" r="5" />
                <circle cx="-12" cy="26" r="3" />
                <circle cx="-11" cy="35" r="2.5" />
                <circle cx="-17" cy="31" r="1.8" />
              </g>
              {/* boquilla */}
              <rect x="2" y="25" width="13" height="10" rx="2" className={styles.ink} />
              {/* hombro y válvula */}
              <rect x="20" y="10" width="34" height="16" rx="5" className={styles.cap} />
              <rect x="31" y="3" width="12" height="9" rx="2" className={styles.ink} />
              {/* cuerpo verde */}
              <rect x="15" y="22" width="44" height="80" rx="9" className={styles.body} />
              {/* brillo */}
              <rect x="20" y="28" width="5" height="64" rx="2.5" className={styles.shine} />
              {/* etiqueta con el monograma de gishikoMichi */}
              <rect x="21" y="46" width="34" height="30" rx="3" className={styles.label} />
              <text
                x="38"
                y="65"
                textAnchor="middle"
                fontSize="9"
                textLength="28"
                lengthAdjust="spacingAndGlyphs"
                className={styles.logo}
              >
                {'</gM_>'}
              </text>
            </g>
          </g>
        </g>
      </svg>
    </button>
  );
}
