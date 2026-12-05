import { BrushStroke } from '@/components/fx/BrushStroke/BrushStroke.jsx';
import styles from './ScrollProgress.module.css';

/**
 * Progreso de lectura (decorativo): franja de tinta con trama de puntos bajo el header que
 * se va pintando con una pincelada roja (con trama Ben-Day encima) según cuánto se ha
 * bajado; en la punta, una gota de spray brillante. La mueve una animación CSS ligada al
 * scroll del documento (`animation-timeline: scroll(root)`), sin JavaScript; donde no hay
 * scroll-driven animations no se muestra.
 */
export function ScrollProgress() {
  return (
    <div aria-hidden="true" className={styles.track} data-pop="red">
      <div className={styles.fill}>
        {/* La pintura se recorta en el borde del relleno: así la gota marca la punta exacta */}
        <span className={styles.paint}>
          <BrushStroke shape="wave" weight={120} animate={false} className={styles.brush} />
        </span>
        <span className={styles.tip} />
      </div>
    </div>
  );
}
