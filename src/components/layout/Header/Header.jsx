import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollProgress } from '@/components/fx/ScrollProgress/ScrollProgress.jsx';
import { DevTag } from '@/components/ui/DevTag/DevTag.jsx';
import { Icon } from '@/components/ui/Icon/Icon.jsx';
import { useActiveSection } from '@/hooks/useActiveSection.js';
import { LanguageSwitcher } from '../LanguageSwitcher/LanguageSwitcher.jsx';
import { NAV_ITEMS, SECTION_IDS } from './navItems.js';
import styles from './Header.module.css';

/** Debe coincidir con el breakpoint del panel en Header.module.css. */
const COMPACT_QUERY = '(max-width: 63.9375em)';
const FOCUSABLE = 'a[href], button:not([disabled])';

/**
 * Cabecera fija tipo HUD: firma (`DevTag`, enlace al Linktree), navegación principal y botón
 * de idioma. Para volver arriba está `BackToTop`.
 * - El enlace de la sección visible lleva `aria-current="location"`.
 * - < 1024 px la nav pasa a un panel desplegable: botón con `aria-expanded`, foco atrapado
 *   entre los botones del header y el panel, cierre con Esc, con el fondo o al elegir un
 *   enlace. En escritorio el panel es `display: contents`.
 * - Idioma: botón con globo + código del idioma activo (visible en todos los tamaños) que
 *   abre una tarjeta de cristal con el selector. Se cierra con Esc, al pulsar fuera, al
 *   sacar el foco o al elegir un idioma. La tarjeta va fuera del <header>, en su propia capa.
 * - Cristal: el del header va en su `::before` (no en el <header>), así el panel móvil puede
 *   llevar su propio `backdrop-filter` y esmerilar la página igual que el header.
 */
export function Header() {
  const { t, i18n } = useTranslation();
  const active = useActiveSection(SECTION_IDS);
  const [open, setOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const toggleRef = useRef(null);
  const panelRef = useRef(null);
  const langButtonRef = useRef(null);
  const langCardRef = useRef(null);
  const panelId = useId();
  const langCardId = useId();
  const langTitleId = useId();

  const lang = i18n.resolvedLanguage ?? 'pt';

  const close = useCallback(({ restoreFocus = false } = {}) => {
    setOpen(false);
    if (restoreFocus) toggleRef.current?.focus();
  }, []);

  const closeLang = useCallback(({ restoreFocus = false } = {}) => {
    setLangOpen(false);
    if (restoreFocus) langButtonRef.current?.focus();
  }, []);

  // Menú abierto: foco al primer enlace, scroll del documento bloqueado, Esc y Tab gestionados
  useEffect(() => {
    if (!open) return undefined;
    const panelFocusables = () => [...(panelRef.current?.querySelectorAll(FOCUSABLE) ?? [])];
    panelFocusables()[0]?.focus();

    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close({ restoreFocus: true });
        return;
      }
      if (event.key !== 'Tab') return;
      const focusables = [langButtonRef.current, toggleRef.current, ...panelFocusables()].filter(
        Boolean,
      );
      const index = focusables.indexOf(document.activeElement);
      const lastIndex = focusables.length - 1;
      if (event.shiftKey && index <= 0) {
        event.preventDefault();
        focusables[lastIndex].focus();
      } else if (!event.shiftKey && (index === lastIndex || index === -1)) {
        event.preventDefault();
        focusables[0].focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      root.style.overflow = previousOverflow;
    };
  }, [open, close]);

  // Si la ventana crece por encima del breakpoint con el panel abierto, se cierra
  useEffect(() => {
    if (!open || typeof window.matchMedia !== 'function') return undefined;
    const media = window.matchMedia(COMPACT_QUERY);
    const onChange = () => {
      if (!media.matches) close();
    };
    media.addEventListener?.('change', onChange);
    return () => media.removeEventListener?.('change', onChange);
  }, [open, close]);

  // Tarjeta de idioma abierta: foco al idioma activo; cierre con Esc, clic fuera o foco fuera
  useEffect(() => {
    if (!langOpen) return undefined;
    const card = langCardRef.current;
    (card?.querySelector('[aria-pressed="true"]') ?? card?.querySelector('button'))?.focus();

    const inside = (node) =>
      node instanceof Node &&
      (card?.contains(node) || langButtonRef.current?.contains(node) || false);

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeLang({ restoreFocus: true });
      }
    };
    const onPointerDown = (event) => {
      if (!inside(event.target)) closeLang();
    };
    const onFocusIn = (event) => {
      if (!inside(event.target)) closeLang();
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('focusin', onFocusIn);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('focusin', onFocusIn);
    };
  }, [langOpen, closeLang]);

  return (
    <>
      <header className={styles.header} data-menu={open ? 'open' : 'closed'}>
        {/* Antes que el panel en el DOM: el menú móvil abierto se pinta encima de la pincelada */}
        <ScrollProgress />
        <div className={`container ${styles.inner}`}>
          {/* Firma: el DevTag de todos los proyectos (abre el Linktree en una pestaña nueva) */}
          <DevTag className={styles.brand} />

          <div className={styles.panel} id={panelId} ref={panelRef}>
            <nav className={styles.nav} aria-label={t('a11y.mainNav')}>
              <ul className={styles.list}>
                {NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className={styles.link}
                      aria-current={active === item.href.slice(1) ? 'location' : undefined}
                      onClick={() => close()}
                    >
                      {t(item.key)}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <button
            ref={langButtonRef}
            type="button"
            className={styles.langButton}
            aria-expanded={langOpen}
            aria-controls={langOpen ? langCardId : undefined}
            aria-label={`${lang.toUpperCase()} — ${t('a11y.languageSwitcher')}: ${t(`language.${lang}`)}`}
            onClick={() => {
              if (open) close();
              setLangOpen((value) => !value);
            }}
          >
            <Icon name="globe" size={22} />
            <span className={styles.langCode}>{lang.toUpperCase()}</span>
            <Icon name="chevronDown" size={16} className={styles.chevron} />
          </button>

          <button
            ref={toggleRef}
            type="button"
            className={styles.toggle}
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => {
              closeLang();
              setOpen((value) => !value);
            }}
          >
            <Icon name={open ? 'close' : 'menu'} size={22} />
            <span className={styles.toggleLabel}>{t('nav.menu')}</span>
          </button>
        </div>
      </header>

      {langOpen && (
        <div
          ref={langCardRef}
          id={langCardId}
          className={styles.langCard}
          role="dialog"
          aria-modal="false"
          aria-labelledby={langTitleId}
        >
          <p id={langTitleId} className={styles.langTitle}>
            <Icon name="globe" size={18} />
            {t('language.choose')}
          </p>
          <LanguageSwitcher onSelect={() => closeLang({ restoreFocus: true })} />
        </div>
      )}

      {open && <div className={styles.backdrop} aria-hidden="true" onClick={() => close()} />}
    </>
  );
}
