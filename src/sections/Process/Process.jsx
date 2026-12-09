import { useTranslation } from 'react-i18next';
import { Drip } from '@/components/fx/Drip/Drip.jsx';
import { Halftone } from '@/components/fx/Halftone/Halftone.jsx';
import { ParallaxLayer } from '@/components/fx/Parallax/ParallaxLayer.jsx';
import { BentoCell } from '@/components/layout/Bento/BentoCell.jsx';
import { BentoSection } from '@/components/layout/Bento/BentoSection.jsx';
import { Button } from '@/components/ui/Button/Button.jsx';
import { GraffitiTitle } from '@/components/ui/GraffitiTitle/GraffitiTitle.jsx';
import { Icon } from '@/components/ui/Icon/Icon.jsx';
import { contactChannels } from '@/data/contact.js';
import { faqs, processSteps, projectMailto, reasons } from '@/data/services.js';
import shared from '../bento.module.css';
import styles from './Process.module.css';

const email = contactChannels.find((channel) => channel.id === 'email');

/**
 * Cómo trabajamos: responde a las dudas que frenan a un cliente antes de escribir
 * (¿qué pasa después?, ¿cuánto cuesta?, ¿cuánto tarda?). Tres viñetas:
 * 1. Proceso en 4 pasos, cada uno con lo que el cliente recibe (expectativas claras).
 * 2. Por qué trabajar conmigo (diferenciales, no adjetivos).
 * 3. Preguntas frecuentes en <details> nativos (teclado y lector de pantalla sin JS) que
 *    terminan en una acción, nunca en un callejón sin salida.
 */
export function Process() {
  const { t } = useTranslation();
  const questionMailto = projectMailto(email.value, t('process.faq.mailSubject'));

  return (
    <BentoSection id="processo" labelledBy="proc-title">
      <BentoCell
        tone="ink"
        pop="orange"
        span={12}
        tilt={0.4}
        index={10}
        decoration={
          <>
            <Drip shape="b" />
            <ParallaxLayer depth={1}>
              <Halftone variant="dots" corner="bottom-right" size="30%" />
            </ParallaxLayer>
          </>
        }
      >
        <div className={`${shared.stack} ${shared.belowDrip}`}>
          <GraffitiTitle
            as="h2"
            id="proc-title"
            lines={[t('sections.process')]}
            size="l"
            fill="accent"
            tilt={-2}
          />
          <p className={shared.lead}>{t('process.intro')}</p>
          <ol className={styles.steps}>
            {processSteps.map((id, i) => (
              <li key={id}>
                <span className={styles.number} aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className={styles.stepTitle}>{t(`process.steps.${id}.title`)}</h3>
                <p className={styles.stepText}>{t(`process.steps.${id}.text`)}</p>
                <p className={styles.output}>
                  <Icon name="check" size={18} className={styles.check} />
                  {t(`process.steps.${id}.output`)}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </BentoCell>

      <BentoCell
        as="aside"
        tone="paper"
        pop="purple"
        span={5}
        tilt={-0.8}
        index={11}
        aria-labelledby="proc-why"
        decoration={
          <ParallaxLayer depth={1}>
            <Halftone variant="lines" corner="top-right" size="40%" />
          </ParallaxLayer>
        }
      >
        <div className={shared.stack}>
          <GraffitiTitle
            as="h3"
            id="proc-why"
            lines={[t('process.why.title')]}
            size="m"
            fill="ink"
            tilt={-1}
            dots={false}
          />
          <ul className={styles.reasons}>
            {reasons.map((id) => (
              <li key={id}>
                <strong>{t(`process.why.items.${id}.title`)}</strong>
                <span>{t(`process.why.items.${id}.text`)}</span>
              </li>
            ))}
          </ul>
        </div>
      </BentoCell>

      <BentoCell
        tone="ink"
        pop="lime"
        span={7}
        tilt={0.6}
        index={12}
        aria-labelledby="proc-faq"
        decoration={
          <ParallaxLayer depth={1}>
            <Halftone variant="dots" corner="bottom-right" size="35%" />
          </ParallaxLayer>
        }
      >
        <div className={shared.stack}>
          <GraffitiTitle
            as="h3"
            id="proc-faq"
            lines={[t('process.faq.title')]}
            size="m"
            fill="accent"
            tilt={-1}
            dots={false}
          />
          <div className={styles.faq}>
            {faqs.map((id) => (
              <details key={id} className={styles.question}>
                <summary>
                  <span>{t(`process.faq.items.${id}.q`)}</span>
                  <Icon name="chevronDown" size={20} className={styles.chevron} />
                </summary>
                <p>{t(`process.faq.items.${id}.a`)}</p>
              </details>
            ))}
          </div>
          <p className={styles.more}>{t('process.faq.more')}</p>
          <Button href={questionMailto} variant="ghost">
            <Icon name="email" size={20} />
            {t('process.faq.cta')}
          </Button>
        </div>
      </BentoCell>
    </BentoSection>
  );
}
