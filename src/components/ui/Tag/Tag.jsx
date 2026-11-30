import styles from './Tag.module.css';

/**
 * Mini-sticker para tecnologías y etiquetas.
 *
 * @param {object} props
 * @param {'paper'|'accent'|'ink'|'lime'|'orange'|'purple'} [props.color='paper'] Lima/naranja solo sobre tinta.
 * @param {number} [props.tilt=0]
 * @param {import('react').ReactNode} props.children
 */
export function Tag({ color = 'paper', tilt = 0, children }) {
  return (
    <span className={styles.tag} data-color={color} style={{ '--tilt': `${tilt}deg` }}>
      {children}
    </span>
  );
}
