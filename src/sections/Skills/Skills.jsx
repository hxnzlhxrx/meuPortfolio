import { useTranslation } from 'react-i18next';
import { Halftone } from '@/components/fx/Halftone/Halftone.jsx';
import { ParallaxLayer } from '@/components/fx/Parallax/ParallaxLayer.jsx';
import { BentoCell } from '@/components/layout/Bento/BentoCell.jsx';
import { BentoSection } from '@/components/layout/Bento/BentoSection.jsx';
import { GraffitiTitle } from '@/components/ui/GraffitiTitle/GraffitiTitle.jsx';
import { Icon } from '@/components/ui/Icon/Icon.jsx';
import { Tag } from '@/components/ui/Tag/Tag.jsx';
import { skillGroups } from '@/data/skills.js';
import shared from '../bento.module.css';
import styles from './Skills.module.css';

/** Columnas de escritorio (de 12): título 4 | Mobile 8 · Web 6 | UX 6 · Datos 6 | Ferramentas 6. */
const SPANS = { mobile: 8, web: 6, ux: 6, data: 6, tools: 6 };
/** Tablet (de 2): Mobile, la lista más larga, a todo el ancho; el resto de 2 en 2. */
const SPANS_MD = { mobile: 2, web: 1, ux: 1, data: 1, tools: 1 };
const TILTS = [-1, 1, 0.5, -0.5];
/** Relleno del título y color de etiquetas por tono (lima/naranja solo sobre tinta, ADR-0006). */
// 'accent' = color protagonista de la viñeta (--pop)
const TITLE_FILL = {
  ink: 'accent',
  accent: 'paper',
  paper: 'ink',
  lime: 'ink',
  orange: 'ink',
  purple: 'paper',
};
const TAG_COLOR = {
  ink: 'accent',
  accent: 'accent',
  paper: 'ink',
  lime: 'ink',
  orange: 'ink',
  purple: 'ink',
};

/** Habilidades: fila completa con el título (4 col) y un panel por grupo. */
export function Skills() {
  const { t } = useTranslation();

  return (
    <BentoSection id="habilidades" labelledBy="skills-title">
      <BentoCell
        tone="paper"
        pop="purple"
        span={4}
        className={styles.titleCell}
        tilt={-0.4}
        index={3}
        decoration={
          <ParallaxLayer depth={0.8}>
            <Halftone variant="lines" corner="bottom-right" size="45%" />
          </ParallaxLayer>
        }
      >
        <GraffitiTitle
          as="h2"
          id="skills-title"
          lines={[t('sections.skills')]}
          size="l"
          fill="ink"
          tilt={2}
        />
      </BentoCell>

      {skillGroups.map((group, i) => (
        <BentoCell
          key={group.id}
          as="article"
          tone={group.tone}
          pop={group.pop}
          span={SPANS[group.id] ?? 4}
          spanMd={SPANS_MD[group.id] ?? 1}
          tilt={TILTS[i % TILTS.length]}
          index={4 + i}
          aria-labelledby={`skill-${group.id}`}
          decoration={
            <ParallaxLayer depth={1}>
              <Halftone
                variant={group.id === 'web' ? 'lines' : 'dots'}
                corner={i % 2 === 0 ? 'top-right' : 'bottom-right'}
                size="50%"
              />
            </ParallaxLayer>
          }
        >
          <div className={shared.stack}>
            <div className={styles.heading}>
              <span className={styles.badge} data-surface={group.tone}>
                <Icon name={group.id} size={26} />
              </span>
              <GraffitiTitle
                as="h3"
                id={`skill-${group.id}`}
                className={styles.groupTitle}
                lines={[t(`skills.groups.${group.id}`)]}
                size="m"
                fill={TITLE_FILL[group.tone]}
                tilt={-1}
                dots={false}
              />
            </div>
            <ul className={shared.tags}>
              {group.items.map((item, n) => {
                const label = typeof item === 'string' ? item : t(`skills.items.${item.key}`);
                return (
                  <li key={typeof item === 'string' ? item : item.key} style={{ '--n': n }}>
                    <Tag color={TAG_COLOR[group.tone]}>{label}</Tag>
                  </li>
                );
              })}
            </ul>
          </div>
        </BentoCell>
      ))}
    </BentoSection>
  );
}
