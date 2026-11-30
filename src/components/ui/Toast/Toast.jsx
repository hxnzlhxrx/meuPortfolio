import styles from './Toast.module.css';

/**
 * Aviso breve tipo etiqueta. La región `status` existe siempre en el DOM para que
 * los lectores de pantalla anuncien cada mensaje nuevo.
 *
 * @param {object} props
 * @param {string} props.message Texto actual ('' = oculto).
 * @param {number} [props.seq=0] Contador que cambia con cada aviso para reiniciar la animación.
 */
export function Toast({ message, seq = 0 }) {
  return (
    <div role="status" aria-live="polite" aria-atomic="true" className={styles.region}>
      {message && (
        <p key={seq} className={styles.toast}>
          {message}
        </p>
      )}
    </div>
  );
}
