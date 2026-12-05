import { Trans, useTranslation } from 'react-i18next';
import { Drip } from '@/components/fx/Drip/Drip.jsx';
import { Halftone } from '@/components/fx/Halftone/Halftone.jsx';
import { ParallaxLayer } from '@/components/fx/Parallax/ParallaxLayer.jsx';
import { BentoCell } from '@/components/layout/Bento/BentoCell.jsx';
import { BentoSection } from '@/components/layout/Bento/BentoSection.jsx';
import { GraffitiTitle } from '@/components/ui/GraffitiTitle/GraffitiTitle.jsx';
import { Tag } from '@/components/ui/Tag/Tag.jsx';
import { spokenLanguages } from '@/data/languages.js';
import shared from '../bento.module.css';
import styles from './About.module.css';

/** Sobre mí: fila completa; texto a la izquierda e idiomas a la derecha desde 1024 px. */
export function About() {
  const { t } = useTranslation();

  return (
    <BentoSection id="sobre" labelledBy="sobre-title">
      <BentoCell
        tone="ink"
        pop="lime"
        span={12}
        tilt={0.6}
        index={2}
        decoration={
          <>
            <Drip shape="a" />
            <ParallaxLayer depth={1}>
              <Halftone variant="dots" corner="bottom-right" size="38%" />
            </ParallaxLayer>
          </>
        }
      >
        <div className={`${styles.layout} ${shared.belowDrip}`}>
          <div className={shared.stack}>
            <GraffitiTitle
              as="h2"
              id="sobre-title"
              lines={[t('sections.about')]}
              size="l"
              fill="accent"
              tilt={-2}
            />
            <p className={shared.lead}>
              <Trans i18nKey="about.p1" />
            </p>
            <p className={shared.lead}>
              <Trans i18nKey="about.p2" />
            </p>
          </div>
          <div className={`${shared.stack} ${styles.languages}`}>
            <GraffitiTitle
              as="h3"
              id="sobre-idiomas"
              lines={[t('about.languagesTitle')]}
              size="s"
              fill="paper"
              tilt={-1}
              dots={false}
            />
            <ul className={shared.tags} aria-labelledby="sobre-idiomas">
              {spokenLanguages.map(({ code, level }, i) => (
                <li key={code} style={{ '--n': i }}>
                  <Tag color="accent" tilt={i % 2 === 0 ? -2 : 2}>
                    {t(`language.${code}`)} · {t(`about.levels.${level}`)}
                  </Tag>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </BentoCell>
    </BentoSection>
  );
}
