import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TornPaper } from '@/components/fx/TornPaper/TornPaper.jsx';
import { Toast } from '@/components/ui/Toast/Toast.jsx';
import { useToast } from '@/hooks/useToast.js';
import { PROFILE_PHOTOS } from './photos.js';
import styles from './Hero.module.css';

/**
 * Foto de perfil en sticker con tratamiento pop (B/N + trama roja) y botón para
 * rotar entre 3 fotos. Porta legacy/mudarImagemPerfil.js.
 */
export function ProfileCarousel() {
  const { t } = useTranslation();
  const [index, setIndex] = useState(0);
  const [toast, notify] = useToast();

  function nextPhoto() {
    setIndex((i) => (i + 1) % PROFILE_PHOTOS.length);
    notify(t('hero.photoChanged'));
  }

  return (
    <div className={styles.visual}>
      <TornPaper
        edges="bottom"
        seed={19}
        className={styles.photoSticker}
        wrapClassName={styles.photoWrap}
      >
        <img
          src={PROFILE_PHOTOS[index]}
          alt={t('hero.photoAlt', { current: index + 1, total: PROFILE_PHOTOS.length })}
          width="360"
          height="360"
          className={styles.photo}
          fetchPriority={index === 0 ? 'high' : undefined}
          decoding="async"
        />
      </TornPaper>

      <button type="button" className={styles.swap} onClick={nextPhoto}>
        <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" className={styles.swapIcon}>
          <path d="M4 4v6h6M20 20v-6h-6M5.5 15a7 7 0 0 0 12.3 2.5M18.5 9A7 7 0 0 0 6.2 6.5" />
        </svg>
        {t('hero.changePhoto')}
      </button>

      <TornPaper
        as="span"
        edges="sides"
        seed={31}
        aria-hidden="true"
        className={styles.signature}
        wrapClassName={styles.signatureWrap}
      >
        gishikoDev
      </TornPaper>

      <Toast message={toast.message} seq={toast.seq} />
    </div>
  );
}
