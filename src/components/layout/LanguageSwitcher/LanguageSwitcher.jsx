import { useTranslation } from 'react-i18next';
import { chooseLanguage, SUPPORTED_LANGUAGES } from '@/i18n';
import styles from './LanguageSwitcher.module.css';

/**
 * Selector de idioma PT · EN · ES · FR. Botones conmutables (`aria-pressed`);
 * el nombre accesible incluye la etiqueta visible ("PT Português") — WCAG 2.5.3.
 * Elegir un idioma lo recuerda en el navegador (`chooseLanguage`).
 *
 * @param {object} props
 * @param {(lng: string) => void} [props.onSelect] Tras pulsar un idioma (incluso el actual).
 */
export function LanguageSwitcher({ onSelect }) {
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
              if (!active) chooseLanguage(lng);
              onSelect?.(lng);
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
