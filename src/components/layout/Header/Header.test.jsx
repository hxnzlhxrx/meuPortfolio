import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import i18n, { CHOICE_KEY } from '@/i18n';
import { Header } from './Header.jsx';
import { SECTION_IDS } from './navItems.js';

/** IntersectionObserver falso: guarda el callback para simular qué secciones cruzan la franja. */
let observerCallback;
class FakeIntersectionObserver {
  constructor(callback) {
    observerCallback = callback;
  }
  observe() {}
  disconnect() {}
}

/** Header + secciones vacías con los ids reales, para que el observer las encuentre. */
function renderWithSections() {
  return render(
    <>
      <Header />
      {SECTION_IDS.map((id) => (
        <section key={id} id={id} />
      ))}
    </>,
  );
}

function cross(ids, isIntersecting = true) {
  act(() =>
    observerCallback(ids.map((id) => ({ target: document.getElementById(id), isIntersecting }))),
  );
}

describe('Header — navegación F3', () => {
  beforeEach(async () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    window.history.replaceState(null, '', '/');
    await act(() => i18n.changeLanguage('pt'));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    document.documentElement.style.overflow = '';
  });

  describe('sección activa', () => {
    it('marca con aria-current="location" solo el enlace de la sección visible', () => {
      renderWithSections();
      const nav = screen.getByRole('navigation', { name: 'Navegação principal' });

      cross(['projetos']);
      expect(within(nav).getByRole('link', { name: 'Projetos' })).toHaveAttribute(
        'aria-current',
        'location',
      );
      expect(
        within(nav)
          .getAllByRole('link')
          .filter((a) => a.hasAttribute('aria-current')),
      ).toHaveLength(1);
    });

    it('en el Hero ningún enlace está marcado', () => {
      renderWithSections();
      cross(['top']);
      const links = within(screen.getByRole('navigation')).getAllByRole('link');
      expect(links.some((a) => a.hasAttribute('aria-current'))).toBe(false);
    });

    it('con dos secciones lado a lado gana la elegida en la nav (hash)', () => {
      renderWithSections();
      cross(['sobre', 'habilidades']);
      const nav = screen.getByRole('navigation');
      expect(within(nav).getByRole('link', { name: 'Sobre' })).toHaveAttribute(
        'aria-current',
        'location',
      );

      act(() => {
        window.history.replaceState(null, '', '#habilidades');
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      });
      expect(within(nav).getByRole('link', { name: 'Habilidades' })).toHaveAttribute(
        'aria-current',
        'location',
      );
    });

    it('si ninguna sección cruza la franja se mantiene la anterior', () => {
      renderWithSections();
      cross(['formacao']);
      cross(['formacao'], false);
      expect(
        within(screen.getByRole('navigation')).getByRole('link', { name: 'Formação' }),
      ).toHaveAttribute('aria-current', 'location');
    });
  });

  describe('menú desplegable (< 1024 px)', () => {
    it('abre con aria-expanded, enfoca el primer enlace y bloquea el scroll', async () => {
      const user = userEvent.setup();
      renderWithSections();
      const toggle = screen.getByRole('button', { name: 'Menu' });
      expect(toggle).toHaveAttribute('aria-expanded', 'false');
      expect(document.getElementById(toggle.getAttribute('aria-controls'))).not.toBeNull();

      await user.click(toggle);
      expect(toggle).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByRole('link', { name: 'Sobre' })).toHaveFocus();
      expect(document.documentElement.style.overflow).toBe('hidden');
    });

    it('Esc cierra el panel y devuelve el foco al botón', async () => {
      const user = userEvent.setup();
      renderWithSections();
      const toggle = screen.getByRole('button', { name: 'Menu' });
      await user.click(toggle);
      await user.keyboard('{Escape}');
      expect(toggle).toHaveAttribute('aria-expanded', 'false');
      expect(toggle).toHaveFocus();
      expect(document.documentElement.style.overflow).toBe('');
    });

    it('el foco queda atrapado entre los botones del header y el panel', async () => {
      const user = userEvent.setup();
      renderWithSections();
      const toggle = screen.getByRole('button', { name: 'Menu' });
      const globe = screen.getByRole('button', { name: /Idioma/ });
      await user.click(toggle);

      // Último elemento del panel: el enlace Contato → vuelve al primer botón (idioma)
      const lastInPanel = screen.getByRole('link', { name: 'Contato' });
      lastInPanel.focus();
      await user.tab();
      expect(globe).toHaveFocus();

      await user.tab({ shift: true });
      expect(lastInPanel).toHaveFocus();
    });

    it('elegir un enlace cierra el panel', async () => {
      const user = userEvent.setup();
      renderWithSections();
      const toggle = screen.getByRole('button', { name: 'Menu' });
      await user.click(toggle);
      await user.click(screen.getByRole('link', { name: 'Contato' }));
      expect(toggle).toHaveAttribute('aria-expanded', 'false');
    });
  });

  describe('botón de idioma (globo + tarjeta)', () => {
    afterEach(() => {
      window.localStorage.removeItem(CHOICE_KEY);
    });

    it('muestra el código del idioma activo y la tarjeta está cerrada', () => {
      renderWithSections();
      const globe = screen.getByRole('button', { name: 'PT — Idioma: Português' });
      expect(globe).toHaveTextContent('PT');
      expect(globe).toHaveAttribute('aria-expanded', 'false');
      expect(screen.queryByRole('group', { name: 'Idioma' })).toBeNull();
    });

    it('abre la tarjeta con el selector y enfoca el idioma activo', async () => {
      const user = userEvent.setup();
      renderWithSections();
      const globe = screen.getByRole('button', { name: /Idioma/ });
      await user.click(globe);

      expect(globe).toHaveAttribute('aria-expanded', 'true');
      const card = screen.getByRole('dialog', { name: 'Escolha o idioma' });
      expect(globe).toHaveAttribute('aria-controls', card.id);
      const pt = within(card).getByRole('button', { name: /^PT\b/ });
      expect(pt).toHaveAttribute('aria-pressed', 'true');
      expect(pt).toHaveFocus();
    });

    it('elegir un idioma lo aplica, lo recuerda, cierra la tarjeta y devuelve el foco', async () => {
      const user = userEvent.setup();
      renderWithSections();
      await user.click(screen.getByRole('button', { name: /Idioma/ }));
      await user.click(screen.getByRole('button', { name: /^ES\b/ }));

      expect(i18n.resolvedLanguage).toBe('es');
      expect(window.localStorage.getItem(CHOICE_KEY)).toBe('es');
      expect(screen.queryByRole('dialog')).toBeNull();
      const globe = screen.getByRole('button', { name: 'ES — Idioma: Español' });
      expect(globe).toHaveFocus();
    });

    it('Esc cierra la tarjeta y devuelve el foco al globo', async () => {
      const user = userEvent.setup();
      renderWithSections();
      const globe = screen.getByRole('button', { name: /Idioma/ });
      await user.click(globe);
      await user.keyboard('{Escape}');
      expect(screen.queryByRole('dialog')).toBeNull();
      expect(globe).toHaveFocus();
    });

    it('pulsar fuera cierra la tarjeta', async () => {
      const user = userEvent.setup();
      renderWithSections();
      await user.click(screen.getByRole('button', { name: /Idioma/ }));
      await user.click(document.getElementById('projetos'));
      expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('abrir el menú cierra la tarjeta de idioma, y abrir el idioma cierra el menú', async () => {
      const user = userEvent.setup();
      renderWithSections();
      const globe = screen.getByRole('button', { name: /Idioma/ });
      const toggle = screen.getByRole('button', { name: 'Menu' });

      await user.click(globe);
      await user.click(toggle);
      expect(screen.queryByRole('dialog')).toBeNull();
      expect(toggle).toHaveAttribute('aria-expanded', 'true');

      await user.click(globe);
      expect(toggle).toHaveAttribute('aria-expanded', 'false');
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
  });
});
