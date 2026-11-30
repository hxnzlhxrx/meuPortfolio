import styles from './CautionTape.module.css';

/**
 * Cinta "caution" con scroll lateral infinito, lento y suave (decorativa).
 * Dos grupos idénticos; cada uno repite la lista para ser más ancho que cualquier
 * pantalla. La pista se desplaza exactamente un grupo y vuelve a empezar: el salto
 * cae sobre un contenido idéntico, así que el bucle no tiene costura.
 *
 * @param {object} props
 * @param {string[]} props.items
 * @param {number} [props.tilt=-2] Rotación en grados.
 * @param {string} [props.className]
 */
const REPEAT = 3;

export function CautionTape({ items, tilt = -2, className }) {
  const group = Array.from({ length: REPEAT }, () => items).flat();

  return (
    <div
      aria-hidden="true"
      className={[styles.tape, className].filter(Boolean).join(' ')}
      style={{ '--tilt': `${tilt}deg` }}
    >
      <div className={styles.track} data-marquee-track="">
        {[0, 1].map((copy) => (
          <div key={copy} className={styles.group}>
            {group.map((item, index) => (
              <span key={`${index}-${item}`} className={styles.item}>
                {item}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
