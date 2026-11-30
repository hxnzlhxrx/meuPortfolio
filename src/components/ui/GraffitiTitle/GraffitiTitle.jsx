import { Fragment } from 'react';
import { buildExtrusion, DEPTH } from './extrusion.js';
import styles from './GraffitiTitle.module.css';

/**
 * Titular pop-art con letras corpóreas: relleno + contorno de tinta + extrusión dura
 * + sombreado de puntos Ben-Day dentro de las letras.
 * El texto es texto real: se lee una sola vez y es seleccionable; las capas son decorativas.
 *
 * Combinaciones válidas (design_system.md §3.3): `paper` y `accent` en cualquier tono;
 * `ink` solo sobre secciones `paper`.
 *
 * @param {object} props
 * @param {'h1'|'h2'|'h3'|'h4'|'p'|'span'} [props.as='h2'] Elemento semántico.
 * @param {string[]} [props.lines] Líneas forzadas (p. ej. nombre y apellido). Si no, usa `children`.
 * @param {string} [props.children] Texto del título cuando no se pasan `lines`.
 * @param {'xl'|'l'|'m'|'s'} [props.size='l']
 * @param {'paper'|'ink'|'accent'|'lime'|'orange'|'purple'} [props.fill='paper'] Lima/naranja solo sobre tinta; púrpura solo sobre papel.
 * @param {number} [props.tilt=-2] Rotación en grados (−3…+3 recomendado).
 * @param {boolean} [props.dots=true] Sombreado Ben-Day en la mitad inferior de las letras.
 * @param {string} [props.id]
 * @param {string} [props.className]
 */
export function GraffitiTitle({
  as: Tag = 'h2',
  lines,
  children,
  size = 'l',
  fill = 'paper',
  tilt = -2,
  dots = true,
  id,
  className,
}) {
  const content = (lines ?? [children]).map((line) => String(line));
  const style = {
    '--title-tilt': `${tilt}deg`,
    '--title-shadow': buildExtrusion(DEPTH[size] ?? DEPTH.l),
  };

  return (
    <Tag
      id={id}
      className={[styles.title, className].filter(Boolean).join(' ')}
      data-size={size}
      data-fill={fill}
      data-dots={dots ? '' : undefined}
      style={style}
    >
      {content.map((line, index) => (
        <Fragment key={`${index}-${line}`}>
          {index > 0 && ' '}
          <span className={styles.line} data-text={line}>
            {line}
          </span>
        </Fragment>
      ))}
    </Tag>
  );
}
