import styles from './Button.module.css';

/**
 * Botón cel-shaded. Con `href` renderiza un enlace (`<a>`); sin él, un `<button>`.
 *
 * @param {object} props
 * @param {'primary'|'secondary'|'ghost'} [props.variant='primary']
 * @param {'md'|'lg'} [props.size='md']
 * @param {string} [props.href]
 * @param {import('react').ReactNode} props.children
 * @param {string} [props.className]
 */
export function Button({ variant = 'primary', size = 'md', href, children, className, ...rest }) {
  const shared = {
    className: [styles.button, className].filter(Boolean).join(' '),
    'data-variant': variant,
    'data-size': size,
  };

  if (href) {
    return (
      <a href={href} {...shared} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <button type="button" {...shared} {...rest}>
      {children}
    </button>
  );
}
