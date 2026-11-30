import { useEffect, useRef } from 'react';
import { createShapeWaves } from './shapeWavesEngine.js';
import styles from './ShapeWaves.module.css';

/**
 * Fondo animado de la página: rejilla de figuras (círculos, cuadrados y triángulos) que
 * ondulan y dibujan un texto en grande (por defecto `</>`; en la página, `</gishikoDev_>`). Reacciona al puntero con un
 * resplandor y ondas (splash). Es decorativo (`aria-hidden`) y no captura eventos.
 *
 * Se pinta en un `<canvas>` fijo detrás de todo con opacidad baja (`opacity`), así no
 * compite con el contenido. Rendimiento: ≤ 30 fps, se pausa con la pestaña oculta y agrupa
 * las figuras en ~20 trazados por cuadro. Con `prefers-reduced-motion` dibuja un solo
 * cuadro estático, sin intro ni interacción.
 *
 * Props con la misma API que el componente de referencia (ver docs/design_system.md §7).
 *
 * @param {object} props
 * @param {string} [props.text='</>'] Admite `
` para partir líneas.
 * @param {string[][]} [props.textLayouts] Distribuciones de líneas alternativas; se usa la
 *   que deja el texto más grande en el viewport (p. ej. 1 línea en desktop, 3 en móvil).
 * @param {string} [props.fontFamily]
 * @param {number} [props.fontWeight=500]
 * @param {number} [props.textSize=0.6] Alto máximo del bloque de texto respecto al alto de la ventana.
 * @param {number} [props.textWidth=0.9] Ancho máximo del texto respecto al ancho de la ventana.
 * @param {number} [props.lineHeight=1.05] Interlineado (× tamaño de fuente).
 * @param {number} [props.minGlyphCells=14] Celdas mínimas por cuerpo de letra; si no caben, la celda se achica.
 * @param {number} [props.minCellSize=6] Límite inferior de esa reducción de celda, en px.
 * @param {'mixed'|'circle'|'square'|'triangle'} [props.shapes='mixed']
 * @param {number} [props.cellSize=10] Lado de la celda en px CSS.
 * @param {number} [props.dotSize=0.75] Tamaño máximo de la figura respecto a la celda.
 * @param {string} [props.color='#929292']
 * @param {string} [props.hoverColor='#ffffff']
 * @param {string} [props.backgroundColor='transparent']
 * @param {number} [props.speed=1]
 * @param {number} [props.scale=1] Escala de las ondas.
 * @param {number} [props.contrast=1]
 * @param {number} [props.brightness=0.4]
 * @param {number} [props.flow=0] Desplazamiento continuo de las ondas.
 * @param {number} [props.direction=0] Ángulo de las ondas en grados.
 * @param {number} [props.fade=0.25] Desvanecido hacia los bordes (fracción del lado).
 * @param {boolean} [props.interactive=true]
 * @param {number} [props.splashRadius=40] Radio del resplandor del puntero en px.
 * @param {number} [props.splashStrength=0.4]
 * @param {number} [props.glow=0.35] Resplandor del texto.
 * @param {boolean} [props.intro=true] Revelado radial desde el centro al cargar.
 * @param {number} [props.introDuration=1.6] Segundos.
 * @param {boolean} [props.paused=false]
 * @param {number} [props.opacity=0.2] Opacidad del lienzo completo.
 * @param {string} [props.className]
 */
export function ShapeWaves({ opacity = 0.2, className, ...options }) {
  const canvasRef = useRef(null);
  // Las opciones se leen en cada cuadro desde la ref: cambiarlas no reinicia la animación
  const optionsRef = useRef(options);
  useEffect(() => {
    optionsRef.current = options;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined' || !canvas.getContext?.('2d')) return undefined;
    return createShapeWaves(canvas, optionsRef);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={[styles.canvas, className].filter(Boolean).join(' ')}
      style={{ opacity }}
      aria-hidden="true"
    />
  );
}
