import { useTranslation } from 'react-i18next';
import { BrushStroke } from '@/components/fx/BrushStroke/BrushStroke.jsx';
import { Halftone } from '@/components/fx/Halftone/Halftone.jsx';
import { ParallaxLayer } from '@/components/fx/Parallax/ParallaxLayer.jsx';
import { Splat } from '@/components/fx/Splat/Splat.jsx';
import { TornPaper } from '@/components/fx/TornPaper/TornPaper.jsx';
import { BentoCell } from '@/components/layout/Bento/BentoCell.jsx';
import { BentoSection } from '@/components/layout/Bento/BentoSection.jsx';
import { Button } from '@/components/ui/Button/Button.jsx';
import { GraffitiTitle } from '@/components/ui/GraffitiTitle/GraffitiTitle.jsx';
import { ProfileCarousel } from './ProfileCarousel.jsx';
import styles from './Hero.module.css';

/** Primera fila del bento: identidad + acción (8 col) y foto (4 col). */
export function Hero() {
  const { t } = useTranslation();

  return (
    <BentoSection id="top" labelledBy="hero-title">
      <BentoCell
        tone="paper"
        pop="red"
        span={8}
        rows={2}
        tilt={-0.6}
        index={0}
        decoration={
          <>
            <ParallaxLayer depth={1}>
              <Halftone variant="dots" corner="top-right" />
            </ParallaxLayer>
            <ParallaxLayer depth={0.5}>
              <Halftone variant="lines" corner="bottom-left" size="55%" />
            </ParallaxLayer>
            <ParallaxLayer depth={-0.4}>
              <Splat
                shape="a"
                size="380px"
                rotate={20}
                style={{ right: '-120px', bottom: '-150px' }}
              />
            </ParallaxLayer>
          </>
        }
      >
        <div className={styles.copy}>
          <TornPaper
            as="p"
            edges="sides"
            seed={3}
            className={styles.greeting}
            wrapClassName={styles.greetingWrap}
          >
            {t('hero.greeting')}
          </TornPaper>

          <div className={styles.stage}>
            <BrushStroke shape="rise" className={styles.brush} />
            <GraffitiTitle
              as="h1"
              id="hero-title"
              lines={['Hansel', 'Hernandez']}
              size="xl"
              fill="paper"
              tilt={-3}
            />
          </div>

          <TornPaper
            as="p"
            edges="bottom"
            seed={7}
            className={styles.tagline}
            wrapClassName={styles.taglineWrap}
          >
            {t('hero.tagline')}
          </TornPaper>

          {/* Para clientes: qué puede hacer por ellos, dicho en su idioma, y a dónde ir */}
          <p className={styles.pitch}>
            {t('hero.pitch')}{' '}
            <a href="#servicos" className={styles.pitchLink}>
              {t('hero.ctaServices')}
              <span aria-hidden="true"> →</span>
            </a>
          </p>

          <div className={`cluster ${styles.ctas}`}>
            <Button href="#projetos" size="lg">
              {t('hero.ctaProjects')}
            </Button>
            <Button href="#contato" size="lg" variant="secondary">
              {t('hero.ctaContact')}
            </Button>
          </div>
        </div>
      </BentoCell>

      <BentoCell
        tone="ink"
        pop="orange"
        span={4}
        rows={2}
        tilt={0.8}
        index={1}
        className={styles.photoCell}
        decoration={
          <ParallaxLayer depth={1}>
            <Halftone variant="dots" corner="top-right" size="90%" />
          </ParallaxLayer>
        }
      >
        <ProfileCarousel />
      </BentoCell>
    </BentoSection>
  );
}
