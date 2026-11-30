import { useTranslation } from 'react-i18next';
import { Halftone } from '@/components/fx/Halftone/Halftone.jsx';
import { ParallaxLayer } from '@/components/fx/Parallax/ParallaxLayer.jsx';
import { BentoCell } from '@/components/layout/Bento/BentoCell.jsx';
import { BentoSection } from '@/components/layout/Bento/BentoSection.jsx';
import { GraffitiTitle } from '@/components/ui/GraffitiTitle/GraffitiTitle.jsx';
import { education } from '@/data/education.js';
import shared from '../bento.module.css';
import styles from './Education.module.css';

/** Formación: línea de tiempo compacta a todo el ancho, del hito más reciente al más antiguo. */
export function Education() {
  const { t } = useTranslation();

  return (
    <BentoSection id="formacao" labelledBy="form-title">
      <BentoCell
        tone="ink"
        pop="purple"
        span={12}
        tilt={-0.4}
        index={9}
        decoration={
          <ParallaxLayer depth={1}>
            <Halftone variant="dots" corner="top-right" size="22%" />
          </ParallaxLayer>
        }
      >
        <div className={shared.stack}>
          <GraffitiTitle
            as="h2"
            id="form-title"
            lines={[t('sections.education')]}
            size="l"
            fill="accent"
            tilt={-2}
          />
          <ol className={styles.timeline}>
            {education.map((item) => (
              <li key={item.id}>
                <span className={styles.year}>{item.period ?? item.year}</span>
                <span className={styles.title}>{t(`education.items.${item.id}`)}</span>
                <span className={styles.place}>{item.institution}</span>
              </li>
            ))}
          </ol>
        </div>
      </BentoCell>
    </BentoSection>
  );
}
