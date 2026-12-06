import { useTranslation } from 'react-i18next';
import { CautionTape } from '@/components/fx/CautionTape/CautionTape.jsx';
import { Halftone } from '@/components/fx/Halftone/Halftone.jsx';
import { DevTag } from '@/components/ui/DevTag/DevTag.jsx';
import { GraffitiTitle } from '@/components/ui/GraffitiTitle/GraffitiTitle.jsx';
import { Icon } from '@/components/ui/Icon/Icon.jsx';
import { SprayQuote } from '@/components/ui/SprayQuote/SprayQuote.jsx';
import { contactChannels } from '@/data/contact.js';
import { marqueeStack } from '@/data/skills.js';
import { NAV_ITEMS } from '../Header/navItems.js';
import styles from './Footer.module.css';

/** Canales del pie: los de trabajo (el teléfono queda en la sección Contacto). */
const FOOTER_CHANNELS = ['email', 'linkedin', 'github', 'behance'];

/** Fecha de compilación que inyecta Vite (vite.config.js → define); null fuera de Vite. */
const BUILD_DATE = typeof __BUILD_DATE__ === 'string' ? new Date(__BUILD_DATE__) : null;

/**
 * Pie del sitio: cinta caution (decorativa) y un cierre con personalidad.
 * - Firma: nombre en letras de grafiti, título profesional y estado "disponible".
 * - Columnas: navegación del sitio y canales de contacto.
 * - Frase de cierre pintada con spray (interactiva: cambia de color).
 * - Barra final: © año, hecho con React + Vite, última actualización (fecha de
 *   compilación) y autoría con el DevTag. Volver arriba ya lo da el BackToTop flotante.
 */
export function Footer() {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage ?? 'pt';
  const year = new Date().getFullYear();
  const updated =
    BUILD_DATE &&
    new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric' }).format(BUILD_DATE);
  const channels = FOOTER_CHANNELS.map((id) => contactChannels.find((c) => c.id === id)).filter(
    Boolean,
  );

  return (
    <>
      {/* La cinta mide 110 % e inclinada: su propio recorte evita que la página se
          ensanche en móvil (el pinch dejaba ver los bordes y descolocaba el header) */}
      <div className={styles.tapeClip}>
        <CautionTape items={marqueeStack} />
      </div>
      <footer className={styles.footer} data-tone="ink" data-pop="lime">
        <Halftone
          variant="dots"
          corner="top-right"
          size="min(38%, 22rem)"
          className={styles.dots}
        />

        <div className={`container ${styles.inner}`}>
          <div className={styles.grid}>
            <div className={styles.brand}>
              <GraffitiTitle
                as="p"
                lines={['Hansel', 'Hernandez']}
                size="m"
                fill="lime"
                tilt={-2}
                className={styles.name}
              />
              <p className={styles.role}>{t('hero.tagline')}</p>
              <p className={styles.status}>
                <span className={styles.statusDot} aria-hidden="true" />
                {t('footer.available')}
              </p>
              <SprayQuote text={t('footer.quote')} hint={t('footer.quoteHint')} />
            </div>

            <nav className={styles.column} aria-labelledby="footer-nav-title">
              <h2 id="footer-nav-title" className={styles.columnTitle}>
                {t('footer.navTitle')}
              </h2>
              <ul className={`${styles.links} ${styles.navLinks}`}>
                {NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <a href={item.href} className={styles.link}>
                      {t(item.key)}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <section className={styles.column} aria-labelledby="footer-contact-title">
              <h2 id="footer-contact-title" className={styles.columnTitle}>
                {t('footer.contactTitle')}
              </h2>
              <ul className={styles.links}>
                {channels.map((channel) => (
                  <li key={channel.id}>
                    <a
                      href={channel.href}
                      className={styles.link}
                      {...(channel.external
                        ? {
                            target: '_blank',
                            rel: 'me noopener noreferrer',
                            'aria-label': `${t(`contact.channels.${channel.id}`)} ${t('a11y.opensInNewTab')}`,
                          }
                        : {})}
                    >
                      <Icon name={channel.id} size={18} />
                      {channel.id === 'email' ? channel.value : t(`contact.channels.${channel.id}`)}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div className={styles.bottom}>
            <p className={styles.meta}>
              <span>{t('footer.copyright', { year })}</span>
              <span>{t('footer.madeWith')}</span>
              {updated && (
                <span>
                  {t('footer.updated')}{' '}
                  <time dateTime={BUILD_DATE.toISOString().slice(0, 10)}>{updated}</time>
                </span>
              )}
            </p>
            <div className={styles.signature}>
              <span className={styles.by}>{t('footer.by')}</span>
              <DevTag />
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
