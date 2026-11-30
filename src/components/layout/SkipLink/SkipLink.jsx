import { useTranslation } from 'react-i18next';
import styles from './SkipLink.module.css';

/** Primer elemento enfocable: salta la cabecera y lleva al contenido principal. */
export function SkipLink({ target = '#conteudo' }) {
  const { t } = useTranslation();
  return (
    <a href={target} className={styles.skip}>
      {t('a11y.skipLink')}
    </a>
  );
}
