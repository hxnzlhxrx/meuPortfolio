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
      <CautionTape items={marqueeStack} />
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
