import styles from './Sticker.module.css';

/**
 * Contenedor tipo sticker: borde blanco grueso, contorno de tinta, sombra dura e inclinación.
 * Úsalo para fotos, badges o bloques destacados.
 *
 * @param {object} props
 * @param {keyof JSX.IntrinsicElements} [props.as='div']
 * @param {'paper'|'accent'|'ink'} [props.color='paper'] Fondo del sticker.
 * @param {number} [props.tilt=0] Rotación en grados.
 * @param {boolean} [props.pop=false] Animación de "pegado" al montar.
 * @param {import('react').ReactNode} props.children
 * @param {string} [props.className]
 */
export function Sticker({
  as: Tag = 'div',
  color = 'paper',
  tilt = 0,
  pop = false,
  children,
  className,
  style,
  ...rest
}) {
  return (
    <Tag
      className={[styles.sticker, className].filter(Boolean).join(' ')}
      data-color={color}
      data-pop={pop ? '' : undefined}
      style={{ '--tilt': `${tilt}deg`, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
