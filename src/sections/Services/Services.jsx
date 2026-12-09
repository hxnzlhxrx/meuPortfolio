import { useTranslation } from 'react-i18next';
import { Halftone } from '@/components/fx/Halftone/Halftone.jsx';
import { ParallaxLayer } from '@/components/fx/Parallax/ParallaxLayer.jsx';
import { Splat } from '@/components/fx/Splat/Splat.jsx';
import { BentoCell } from '@/components/layout/Bento/BentoCell.jsx';
import { BentoSection } from '@/components/layout/Bento/BentoSection.jsx';
import { Button } from '@/components/ui/Button/Button.jsx';
import { GraffitiTitle } from '@/components/ui/GraffitiTitle/GraffitiTitle.jsx';
import { Icon } from '@/components/ui/Icon/Icon.jsx';
import { Tag } from '@/components/ui/Tag/Tag.jsx';
import { contactChannels, whatsappHref } from '@/data/contact.js';
import { projects } from '@/data/projects.js';
import { audiences, projectMailto, services } from '@/data/services.js';
import shared from '../bento.module.css';
import skillStyles from '../Skills/Skills.module.css';
import styles from './Services.module.css';

const email = contactChannels.find((channel) => channel.id === 'email');

/** Escritorio (de 12): intro 5 | Web 7 · Mobile 4 | UX 4 | Datos 4. */
const SPANS = { web: 7, mobile: 4, ux: 4, data: 4 };
/** Tablet (de 2): Web y Datos a todo el ancho; Mobile y UX lado a lado. */
const SPANS_MD = { web: 2, mobile: 1, ux: 1, data: 2 };
const TILTS = [0.8, -0.6, 0.5, -0.8];
/** Relleno del título y color de etiquetas por tono (lima/naranja solo sobre tinta, ADR-0006). */
const TITLE_FILL = { ink: 'accent', purple: 'paper' };
const TAG_COLOR = { ink: 'accent', purple: 'ink' };

/**
 * Servicios: lo que Hansel construye para personas y empresas, escrito desde el resultado
 * para el cliente (no desde la tecnología). Viñeta de entrada con el público y la CTA
 * principal (email con plantilla), y una tarjeta por servicio con: beneficio, "ideal si…"
 * (el cliente se reconoce en su situación), entregables y un caso real como prueba. Las
 * tarjetas anchas pueden añadir sus estándares de calidad (`includes`) y las métricas
 * confirmadas del caso real (`proof`).
 */
export function Services() {
  const { t } = useTranslation();
  const mailto = projectMailto(email.value, t('services.mail.subject'), t('services.mail.body'));

  return (
    <BentoSection id="servicos" labelledBy="serv-title">
      <BentoCell
        tone="paper"
        pop="red"
        span={5}
        spanMd={2}
        tilt={-0.6}
        index={3}
        decoration={
          <>
            <ParallaxLayer depth={1}>
              <Halftone variant="dots" corner="top-right" size="40%" />
            </ParallaxLayer>
            <ParallaxLayer depth={-0.4}>
              <Splat
                shape="b"
                size="260px"
                rotate={-30}
                style={{ right: '-110px', bottom: '-120px' }}
              />
            </ParallaxLayer>
          </>
        }
      >
        <div className={`${shared.stack} ${styles.intro}`}>
          <p className={shared.kind}>{t('services.eyebrow')}</p>
          <GraffitiTitle
            as="h2"
            id="serv-title"
            lines={[t('sections.services')]}
            size="l"
            fill="ink"
            tilt={-2}
          />
          <p className={styles.pitch}>{t('services.intro')}</p>
          <div className={shared.stack}>
            <h3 id="serv-audience" className={shared.kind}>
              {t('services.audienceTitle')}
            </h3>
            <ul className={shared.tags} aria-labelledby="serv-audience">
              {audiences.map((id, i) => (
                <li key={id} style={{ '--n': i }}>
                  <Tag color="ink" tilt={i % 2 === 0 ? -2 : 2}>
                    {t(`services.audience.${id}`)}
                  </Tag>
                </li>
              ))}
            </ul>
          </div>
          <div className={styles.actions}>
            <Button href={mailto} size="lg">
              <Icon name="email" size={22} />
              {t('services.cta')}
            </Button>
            <Button
              href={whatsappHref(t('contact.whatsappMessage'))}
              size="lg"
              variant="secondary"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icon name="whatsapp" size={22} />
              {t('contact.whatsapp')}
              <Icon name="external" size={18} />
              <span className="sr-only">{t('a11y.opensInNewTab')}</span>
            </Button>
          </div>
          <p className={styles.note}>{t('services.ctaNote')}</p>
        </div>
      </BentoCell>

      {services.map((service, i) => {
        const titleId = `serv-${service.id}`;
        const caseTitle = t(`projects.items.${service.caseStudy}.title`);
        const caseProject = service.proof
          ? projects.find((project) => project.id === service.caseStudy)
          : null;
        return (
          <BentoCell
            key={service.id}
            as="article"
            tone={service.tone}
            pop={service.pop}
            span={SPANS[service.id]}
            spanMd={SPANS_MD[service.id]}
            tilt={TILTS[i % TILTS.length]}
            index={4 + i}
            aria-labelledby={titleId}
            decoration={
              <>
                <ParallaxLayer depth={1}>
                  <Halftone
                    variant={i % 2 === 0 ? 'dots' : 'lines'}
                    corner={i % 2 === 0 ? 'top-right' : 'bottom-right'}
                    size="45%"
                  />
                </ParallaxLayer>
                {service.stripes && (
                  <ParallaxLayer depth={0.6}>
                    <Halftone variant="lines" corner="bottom-right" size="55%" />
                  </ParallaxLayer>
                )}
              </>
            }
          >
            <div className={`${shared.stack} ${styles.card}`}>
              <div className={skillStyles.heading}>
                <span className={skillStyles.badge} data-surface={service.tone}>
                  <Icon name={service.id} size={26} />
                </span>
                <GraffitiTitle
                  as="h3"
                  id={titleId}
                  className={styles.cardTitle}
                  lines={[t(`services.items.${service.id}.title`)]}
                  size="m"
                  fill={TITLE_FILL[service.tone]}
                  tilt={-1}
                  dots={false}
                />
              </div>
              <p className={shared.lead}>{t(`services.items.${service.id}.text`)}</p>
              <p className={styles.fit}>
                <strong>{t('services.fitLabel')}</strong> {t(`services.items.${service.id}.fit`)}
              </p>
              <ul className={shared.tags} aria-label={t('services.deliverables')}>
                {service.tags.map((tag, n) => (
                  <li key={tag} style={{ '--n': n }}>
                    <Tag color={TAG_COLOR[service.tone]}>
                      {t(`services.items.${service.id}.tags.${tag}`)}
                    </Tag>
                  </li>
                ))}
              </ul>
              {service.includes && (
                <section className={styles.includes} aria-labelledby={`${titleId}-inc`}>
                  <h4 id={`${titleId}-inc`} className={shared.kind}>
                    {t('services.includesTitle')}
                  </h4>
                  <ul className={styles.includeList}>
                    {service.includes.map((id) => (
                      <li key={id} className={styles.include}>
                        <strong>{t(`services.items.${service.id}.includes.${id}.title`)}</strong>
                        <span>{t(`services.items.${service.id}.includes.${id}.text`)}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              <div className={styles.cardFoot}>
                {caseProject && (
                  <dl
                    className={styles.proof}
                    aria-label={t('services.proofLabel', { title: caseTitle })}
                  >
                    {caseProject.metrics.map((value, n) => (
                      <div key={n} className={styles.proofItem}>
                        <dt>{t(`projects.items.${caseProject.id}.metric${n + 1}`)}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                <a className={styles.caseLink} href={`#proj-${service.caseStudy}`}>
                  {t('services.caseLink', { title: caseTitle })}
                  <span aria-hidden="true"> →</span>
                </a>
              </div>
            </div>
          </BentoCell>
        );
      })}
    </BentoSection>
  );
}
