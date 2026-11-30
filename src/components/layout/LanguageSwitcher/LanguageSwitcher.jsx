import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES } from '@/i18n';
import styles from './LanguageSwitcher.module.css';

/**
 * Selector de idioma PT · EN · ES · FR. Botones conmutables (`aria-pressed`);
 * el nombre accesible incluye la etiqueta visible ("PT Português") — WCAG 2.5.3.
 */
export function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const current = i18n.resolvedLanguage;

  return (
    <div className={styles.switcher} role="group" aria-label={t('a11y.languageSwitcher')}>
      {SUPPORTED_LANGUAGES.map((lng) => {
        const active = lng === current;
        return (
          <button
            key={lng}
            type="button"
            className={styles.option}
            aria-pressed={active}
            lang={lng}
            onClick={() => {
              if (!active) i18n.changeLanguage(lng);
            }}
          >
            <span aria-hidden="true">{lng.toUpperCase()}</span>
            <span className="sr-only">
              {lng.toUpperCase()} {t(`language.${lng}`, { lng })}
            </span>
          </button>
        );
      })}
    </div>
  );
}
