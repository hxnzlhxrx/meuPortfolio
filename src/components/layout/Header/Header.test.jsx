import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import i18n from '@/i18n';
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

    it('el foco queda atrapado entre el botón y el panel', async () => {
      const user = userEvent.setup();
      renderWithSections();
      const toggle = screen.getByRole('button', { name: 'Menu' });
      await user.click(toggle);

      // Último elemento del panel: el botón FR del selector de idioma
      const lastInPanel = screen.getByRole('button', { name: /^FR\b/ });
      lastInPanel.focus();
      await user.tab();
      expect(toggle).toHaveFocus();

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
});
