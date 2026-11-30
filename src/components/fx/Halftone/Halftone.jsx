import styles from './Halftone.module.css';

/**
 * Trama pop-art decorativa: puntos Ben-Day o líneas halftone de trazo grueso,
 * en el color de tinta del tono activo (monocromo). Se desvanece desde una esquina.
 *
 * @param {object} props
 * @param {'dots'|'lines'} [props.variant='dots']
 * @param {'top-left'|'top-right'|'bottom-left'|'bottom-right'} [props.corner='top-right']
 * @param {boolean} [props.accent=false] Usa el color de acento en lugar de la tinta.
 * @param {string} [props.size] Ancho (p. ej. '55%'); por defecto 70% del contenedor.
 * @param {string} [props.className] Para posicionar/dimensionar desde la celda.
 */
export function Halftone({
  variant = 'dots',
  corner = 'top-right',
  accent = false,
  size,
  className,
}) {
  return (
    <div
      aria-hidden="true"
      className={[
        styles.halftone,
        variant === 'lines' ? 'fx-halftone-lines' : 'fx-benday',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      data-corner={corner}
      data-accent={accent ? '' : undefined}
      style={size ? { width: size } : undefined}
    />
  );
}
