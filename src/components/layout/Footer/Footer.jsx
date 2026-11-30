import { useTranslation } from 'react-i18next';
import { CautionTape } from '@/components/fx/CautionTape/CautionTape.jsx';
import { SprayQuote } from '@/components/ui/SprayQuote/SprayQuote.jsx';
import { marqueeStack } from '@/data/skills.js';
import styles from './Footer.module.css';

/** Cinta caution (decorativa) + pie con créditos y la frase de cierre. */
export function Footer() {
  const { t } = useTranslation();

  return (
    <>
      {/* La cinta mide 110 % e inclinada: su propio recorte evita que la página se
          ensanche en móvil (el pinch dejaba ver los bordes y descolocaba el header) */}
      <div className={styles.tapeClip}>
        <CautionTape items={marqueeStack} />
      </div>
      <footer className={styles.footer}>
        <div className={`container ${styles.inner}`}>
          <p>
            {t('footer.rights')} <span className={styles.brand}>gishikoDev</span>
          </p>
          <SprayQuote text={t('footer.quote')} hint={t('footer.quoteHint')} />
        </div>
      </footer>
    </>
  );
}
