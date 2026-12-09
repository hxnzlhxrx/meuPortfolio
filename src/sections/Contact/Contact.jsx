import { useTranslation } from 'react-i18next';
import { Halftone } from '@/components/fx/Halftone/Halftone.jsx';
import { ParallaxLayer } from '@/components/fx/Parallax/ParallaxLayer.jsx';
import { Splat } from '@/components/fx/Splat/Splat.jsx';
import { BentoCell } from '@/components/layout/Bento/BentoCell.jsx';
import { BentoSection } from '@/components/layout/Bento/BentoSection.jsx';
import { Button } from '@/components/ui/Button/Button.jsx';
import { GraffitiTitle } from '@/components/ui/GraffitiTitle/GraffitiTitle.jsx';
import { Icon } from '@/components/ui/Icon/Icon.jsx';
import { Toast } from '@/components/ui/Toast/Toast.jsx';
import { contactChannels, whatsappHref } from '@/data/contact.js';
import { projectMailto } from '@/data/services.js';
import { useToast } from '@/hooks/useToast.js';
import shared from '../bento.module.css';
import styles from './Contact.module.css';

const email = contactChannels.find((channel) => channel.id === 'email');
const github = contactChannels.find((channel) => channel.id === 'github');

/**
 * Contacto: cierre del tablero a todo el ancho, con el mayor peso visual de la página
 * después del Hero. Viñeta roja (color de acción principal) con título XL y dos CTAs:
 * contar un proyecto (email con asunto y guía ya escritos: el cliente no parte de una hoja
 * en blanco) y ver los proyectos en GitHub; al lado, los 5 canales (email directo incluido).
 *
 * "Copiar email" previene el callejón sin salida de `mailto:` sin cliente de correo
 * (Nielsen #5) y confirma con un aviso; si el portapapeles falla, el aviso muestra el
 * email para copiarlo a mano (#9). Los enlaces externos llevan un ícono visible (#4).
 */
export function Contact() {
  const { t } = useTranslation();
  const [toast, notify] = useToast(3000);
  const mailto = projectMailto(email.value, t('services.mail.subject'), t('services.mail.body'));

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email.value);
      notify(t('contact.copied'));
    } catch {
      notify(t('contact.copyFailed', { email: email.value }));
    }
  }

  return (
    <BentoSection id="contato" labelledBy="cont-title">
      <BentoCell
        tone="accent"
        pop="ink"
        span={7}
        spanXl={8}
        tilt={-0.6}
        index={10}
        className={styles.cta}
        decoration={
          <>
            <ParallaxLayer depth={1}>
              <Halftone variant="dots" corner="bottom-right" size="35%" />
            </ParallaxLayer>
            <ParallaxLayer depth={-0.4}>
              <Splat
                shape="c"
                size="340px"
                rotate={60}
                style={{ right: '-110px', top: '-120px' }}
              />
            </ParallaxLayer>
          </>
        }
      >
        <div className={`${shared.stack} ${styles.ctaBody}`}>
          <GraffitiTitle
            as="h2"
            id="cont-title"
            lines={[t('sections.contact')]}
            size="xl"
            fill="paper"
            tilt={-3}
          />
          <p className={styles.pitch}>{t('contact.intro')}</p>
          <div className={styles.actions}>
            <Button href={mailto} size="lg">
              <Icon name="email" size={22} />
              {t('contact.ctaEmail')}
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
            <Button
              href={github.href}
              size="lg"
              variant="ghost"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icon name="github" size={22} />
              {t('contact.ctaProjects')}
              <Icon name="external" size={18} />
              <span className="sr-only">{t('a11y.opensInNewTab')}</span>
            </Button>
            <Button size="lg" variant="ghost" onClick={copyEmail}>
              <Icon name="copy" size={22} />
              {t('contact.copyEmail')}
            </Button>
          </div>
        </div>
      </BentoCell>

      <BentoCell
        as="aside"
        tone="ink"
        pop="lime"
        span={5}
        spanXl={4}
        tilt={0.9}
        index={11}
        aria-labelledby="cont-channels"
        decoration={
          <ParallaxLayer depth={1}>
            <Halftone variant="lines" corner="top-right" size="45%" />
          </ParallaxLayer>
        }
      >
        <div className={shared.stack}>
          <GraffitiTitle
            as="h3"
            id="cont-channels"
            lines={[t('contact.channelsTitle')]}
            size="m"
            fill="accent"
            tilt={-1}
            dots={false}
          />
          <ul className={styles.links}>
            {contactChannels.map((channel) => (
              <li key={channel.id}>
                <a
                  href={channel.href}
                  {...(channel.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  <span className={styles.label}>
                    <Icon name={channel.id} size={20} className={styles.icon} />
                    {t(`contact.channels.${channel.id}`)}
                  </span>
                  <span className={styles.value}>
                    {channel.value}
                    {channel.external && <Icon name="external" size={16} />}
                  </span>
                  {channel.external && <span className="sr-only">{t('a11y.opensInNewTab')}</span>}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </BentoCell>
      <Toast message={toast.message} seq={toast.seq} />
    </BentoSection>
  );
}
