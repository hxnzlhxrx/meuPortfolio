import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Drip } from '@/components/fx/Drip/Drip.jsx';
import { Halftone } from '@/components/fx/Halftone/Halftone.jsx';
import { ParallaxLayer } from '@/components/fx/Parallax/ParallaxLayer.jsx';
import { Splat } from '@/components/fx/Splat/Splat.jsx';
import { BentoCell } from '@/components/layout/Bento/BentoCell.jsx';
import { BentoSection } from '@/components/layout/Bento/BentoSection.jsx';
import { Button } from '@/components/ui/Button/Button.jsx';
import CardSwap, { Card } from '@/components/ui/CardSwap/CardSwap.jsx';
import { GraffitiTitle } from '@/components/ui/GraffitiTitle/GraffitiTitle.jsx';
import { Icon } from '@/components/ui/Icon/Icon.jsx';
import { Tag } from '@/components/ui/Tag/Tag.jsx';
import { projects } from '@/data/projects.js';
import { useRailFocus } from '@/hooks/useRailFocus.js';
import shared from '../bento.module.css';
import styles from './Projects.module.css';

/** Orden de los botones y su ícono. El primero que exista va como botón principal. */
const LINK_KINDS = /** @type {const} */ ([
  ['demo', 'web'],
  ['figma', 'figma'],
  ['repo', 'github'],
  ['behance', 'behance'],
]);

/** Las dos primeras viñetas secundarias van al lado del destacado (5 col); el resto, de 4. */
const SIDE_CELLS = 2;

/**
 * Proyectos: el primero es la viñeta destacada (7×2) con el título de la sección;
 * dos viñetas de 5×1 a su lado y el resto en filas de 4 columnas.
 *
 * En escritorio con scroll-driven animations las viñetas forman un carril horizontal: la
 * sección se alarga, el escenario queda fijo bajo el header y la tira avanza de lado
 * mientras se baja (Projects.module.css). Fuera de ese caso, los envoltorios del carril son
 * `display: contents` y el bento queda como siempre.
 */
export function Projects() {
  const { t } = useTranslation();
  const [featured, ...rest] = projects;
  const railRef = useRef(null);
  useRailFocus(railRef);

  return (
    <BentoSection id="projetos" labelledBy="proj-title">
      <div ref={railRef} className={styles.rail} style={{ '--rail-cards': projects.length }}>
        <div className={styles.stage}>
          <div className={styles.track}>
            <BentoCell
              as="article"
              tone="paper"
              pop="purple"
              span={7}
              rows={2}
              tilt={0.5}
              index={6}
              className={styles.spray}
              aria-labelledby={`proj-${featured.id}`}
              decoration={
                <>
                  <ParallaxLayer depth={1}>
                    <Halftone variant="dots" corner="top-right" size="55%" />
                  </ParallaxLayer>
                  <ParallaxLayer depth={-0.4}>
                    <Splat
                      shape="b"
                      color="ink"
                      size="330px"
                      rotate={-30}
                      style={{ left: '-110px', bottom: '-130px' }}
                    />
                  </ParallaxLayer>
                  {/* El goteo cuelga del borde: va fuera de los planos y por encima */}
                  <Drip shape="b" color="ink" />
                </>
              }
            >
              <div className={`${shared.stack} ${shared.belowDrip} ${styles.body}`}>
                <GraffitiTitle
                  as="h2"
                  id="proj-title"
                  lines={[t('sections.projects')]}
                  size="l"
                  fill="accent"
                  tilt={-2}
                />
                <ProjectBody project={featured} featured />
              </div>
            </BentoCell>

            {rest.map((project, i) => {
              const ink = i % 2 === 0;
              // En tablet van de 2 en 2: si sobra una, ocupa la fila entera
              const lastAlone = i === rest.length - 1 && rest.length % 2 === 1;
              return (
                <BentoCell
                  key={project.id}
                  as="article"
                  tone={ink ? 'ink' : 'paper'}
                  pop={ink ? 'orange' : 'red'}
                  span={i < SIDE_CELLS ? 5 : 4}
                  spanMd={lastAlone ? 2 : 1}
                  tilt={ink ? -0.8 : 0.7}
                  index={7 + i}
                  className={styles.spray}
                  aria-labelledby={`proj-${project.id}`}
                  decoration={
                    <ParallaxLayer depth={ink ? 0.7 : 1}>
                      <Halftone
                        variant={ink ? 'dots' : 'lines'}
                        corner={ink ? 'top-right' : 'bottom-right'}
                        size="50%"
                      />
                    </ParallaxLayer>
                  }
                >
                  <div className={`${shared.stack} ${styles.body}`}>
                    <ProjectBody project={project} tone={ink ? 'ink' : 'paper'} order={i + 1} />
                  </div>
                </BentoCell>
              );
            })}
          </div>
        </div>
      </div>
    </BentoSection>
  );
}

/**
 * @param {object} props
 * @param {import('@/data/projects.js').Project} props.project
 * @param {boolean} [props.featured=false]
 * @param {'paper'|'ink'} [props.tone='paper'] Tono de la viñeta (tema del CardSwap).
 * @param {number} [props.order=0] Posición en la sección (desfasa el autoplay de las capturas).
 */
function ProjectBody({ project, featured = false, tone = 'paper', order = 0 }) {
  const { t } = useTranslation();
  const key = `projects.items.${project.id}`;
  const title = t(`${key}.title`);
  const links = LINK_KINDS.filter(([kind]) => project.links?.[kind]);

  return (
    <>
      <div className={styles.head}>
        {featured ? (
          <Tag color="accent">
            {t(`${key}.kind`)} · {t('projects.featured')}
          </Tag>
        ) : (
          <p className={shared.kind}>{t(`${key}.kind`)}</p>
        )}
        <h3 id={`proj-${project.id}`} className={styles.title}>
          {title}
        </h3>
      </div>
      {project.shots.length > 0 && (
        <div className={styles.shots}>
          <CardSwap
            label={t('projects.shotsLabel', { title })}
            theme={tone === 'ink' ? 'ink' : 'paper'}
            width={480}
            height={300}
            cardDistance={28}
            verticalDistance={24}
            depth={60}
            skewAmount={4}
            hoverSpread={0.08}
            visibleCards={Math.min(3, project.shots.length)}
            // Cada pila pasa en su propio compás para que no cambien todas a la vez
            delay={4500 + order * 700}
          >
            {project.shots.map((shot, i) => (
              <Card key={shot.src}>
                <img
                  className={styles.shotImg}
                  src={shot.src}
                  srcSet={shot.srcSet}
                  sizes="(min-width: 64em) 480px, 90vw"
                  alt={t(`${key}.shots.${i + 1}`)}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              </Card>
            ))}
          </CardSwap>
        </div>
      )}
      <div className={styles.info}>
        <p className={shared.lead}>{t(`${key}.description`)}</p>
        {project.highlights > 0 && (
          <section className={styles.highlights} aria-labelledby={`proj-${project.id}-hl`}>
            <h4 id={`proj-${project.id}-hl`} className={shared.kind}>
              {t('projects.highlights')}
            </h4>
            <ul className={styles.highlightList}>
              {Array.from({ length: project.highlights }, (_, i) => (
                <li key={i} className={styles.highlight}>
                  <strong>{t(`${key}.highlights.${i + 1}.title`)}</strong>
                  <span>{t(`${key}.highlights.${i + 1}.text`)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
        <ul className={shared.tags} aria-label={t('projects.stack')}>
          {project.stack.map((tech, n) => (
            <li key={tech} style={{ '--n': n }}>
              <Tag>{tech}</Tag>
            </li>
          ))}
        </ul>
        <dl className={styles.metrics} aria-label={t('projects.metrics')}>
          {project.metrics.map((value, i) => (
            <div key={i} className={styles.metric}>
              <dt>{t(`${key}.metric${i + 1}`)}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        {links.length > 0 && (
          <ul className={styles.links} aria-label={t('projects.links.label', { title })}>
            {links.map(([kind, icon], i) => (
              <li key={kind}>
                <Button
                  href={project.links[kind]}
                  variant={i === 0 ? 'primary' : 'ghost'}
                  target="_blank"
                  rel="noopener noreferrer"
                  // Empieza por el texto visible (WCAG 2.5.3) y nombra el proyecto: en la lista
                  // de enlaces de un lector de pantalla no hay tres "Ver ao vivo" iguales
                  aria-label={`${t(`projects.links.${kind}`)} — ${title} ${t('a11y.opensInNewTab')}`}
                >
                  <Icon name={icon} size={20} />
                  {t(`projects.links.${kind}`)}
                  <Icon name="external" size={16} />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
