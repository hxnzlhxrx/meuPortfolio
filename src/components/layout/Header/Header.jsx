import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/ui/Icon/Icon.jsx';
import { useActiveSection } from '@/hooks/useActiveSection.js';
import { LanguageSwitcher } from '../LanguageSwitcher/LanguageSwitcher.jsx';
import { NAV_ITEMS, SECTION_IDS } from './navItems.js';
import styles from './Header.module.css';

/** Debe coincidir con el breakpoint del panel en Header.module.css. */
const COMPACT_QUERY = '(max-width: 63.9375em)';
const FOCUSABLE = 'a[href], button:not([disabled])';

/**
 * Cabecera fija tipo HUD: firma, navegación principal y selector de idioma.
 * - El enlace de la sección visible lleva `aria-current="location"`.
 * - < 1024 px la nav y el selector de idioma pasan a un panel desplegable: botón con
 *   `aria-expanded`, foco atrapado entre el botón y el panel, cierre con Esc, con el
 *   fondo o al elegir un enlace. En escritorio el panel es `display: contents`.
 */
export function Header() {
  const { t } = useTranslation();
  const active = useActiveSection(SECTION_IDS);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef(null);
  const panelRef = useRef(null);
  const panelId = useId();

  const close = useCallback(({ restoreFocus = false } = {}) => {
    setOpen(false);
    if (restoreFocus) toggleRef.current?.focus();
  }, []);

  // Al abrir: foco al primer enlace, scroll del documento bloqueado, Esc y Tab gestionados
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
      const focusables = [toggleRef.current, ...panelFocusables()].filter(Boolean);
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

  return (
    <>
      <header className={styles.header} data-menu={open ? 'open' : 'closed'}>
        <div className={`container ${styles.inner}`}>
          <a href="#top" className={styles.brand} aria-label={t('a11y.home')}>
            gishiko<span>Dev</span>
          </a>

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

            <LanguageSwitcher />
          </div>

          <button
            ref={toggleRef}
            type="button"
            className={styles.toggle}
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((value) => !value)}
          >
            <Icon name={open ? 'close' : 'menu'} size={22} />
            <span className={styles.toggleLabel}>{t('nav.menu')}</span>
          </button>
        </div>
      </header>

      {open && <div className={styles.backdrop} aria-hidden="true" onClick={() => close()} />}
    </>
  );
}
