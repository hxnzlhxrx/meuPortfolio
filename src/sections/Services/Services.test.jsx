import { act, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import i18n from '@/i18n';
import { projects } from '@/data/projects.js';
import { services } from '@/data/services.js';
import { Services } from './Services.jsx';

describe('Services (oferta para clientes)', () => {
  beforeEach(async () => {
    await act(() => i18n.changeLanguage('es'));
  });

  it('es una sección nombrada con un h2 y una tarjeta <article> por servicio', () => {
    const { container } = render(<Services />);
    const section = container.querySelector('#servicos');
    expect(section).toHaveAttribute('aria-labelledby', 'serv-title');
    expect(screen.getByRole('heading', { level: 2 })).toHaveAccessibleName('¿Qué creamos juntos?');

    const cards = screen.getAllByRole('article');
    expect(cards).toHaveLength(services.length);
    expect(
      cards.map((card) => within(card).getByRole('heading', { level: 3 }).textContent),
    ).toEqual([
      'Sitios y plataformas web',
      'Apps para Android e iOS',
      'Diseño UX/UI y prototipos',
      'Datos, dashboards y automatización',
    ]);
  });

  it('cada servicio dice para quién es ("Ideal si:") y enlaza a un caso real que existe', () => {
    render(<Services />);
    const ids = projects.map((project) => project.id);
    for (const card of screen.getAllByRole('article')) {
      expect(card).toHaveTextContent(/Ideal si:/);
      const proof = within(card).getByRole('link', { name: /^Ver caso real: / });
      const target = proof.getAttribute('href').replace('#proj-', '');
      expect(ids).toContain(target);
    }
  });

  it('la CTA abre un email con asunto y una guía para describir el proyecto', () => {
    render(<Services />);
    const href = screen.getByRole('link', { name: 'Cuéntame tu proyecto' }).getAttribute('href');
    const url = new URL(href);
    expect(url.protocol).toBe('mailto:');
    expect(url.pathname).toBe('hanzlhero@gmail.com');
    expect(url.searchParams.get('subject')).toBe('Quiero hablar de un proyecto');
    expect(url.searchParams.get('body')).toContain('Plazo ideal:');
  });

  it('sin claves de i18n sin traducir en ningún idioma', async () => {
    for (const lng of ['pt', 'en', 'es', 'fr']) {
      await act(() => i18n.changeLanguage(lng));
      const { container, unmount } = render(<Services />);
      expect(container.textContent).not.toMatch(/services\.|projects\.items/);
      unmount();
    }
  });
});
