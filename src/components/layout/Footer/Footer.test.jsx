import { act, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import i18n from '@/i18n';
import { Footer } from './Footer.jsx';

function renderFooter() {
  render(<Footer />);
  return screen.getByRole('contentinfo');
}

describe('Footer', () => {
  beforeEach(async () => {
    await act(() => i18n.changeLanguage('pt'));
  });

  it('firma con nombre, título profesional y estado disponible', () => {
    const footer = renderFooter();
    expect(footer).toHaveTextContent('Hansel');
    expect(footer).toHaveTextContent('Hernandez');
    expect(footer).toHaveTextContent('Desenvolvedor Full Stack & Mobile');
    expect(footer).toHaveTextContent('Disponível para projetos e novas oportunidades');
  });

  it('© con el año actual, sin claves de i18n sin traducir', () => {
    const footer = renderFooter();
    const year = new Date().getFullYear();
    expect(footer).toHaveTextContent(`© ${year} Hansel Hernandez`);
    expect(footer.textContent).not.toMatch(/footer\.|a11y\.|contact\.channels/);
  });

  it('muestra la fecha de la última actualización (compilación) en un <time>', () => {
    const footer = renderFooter();
    const time = footer.querySelector('time');
    expect(time).not.toBeNull();
    expect(time.getAttribute('datetime')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(footer).toHaveTextContent('Atualizado em');
  });

  it('navegación del pie con las 6 secciones', () => {
    renderFooter();
    const nav = screen.getByRole('navigation', { name: 'Navegação' });
    const links = within(nav).getAllByRole('link');
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      '#sobre',
      '#servicos',
      '#habilidades',
      '#projetos',
      '#formacao',
      '#contato',
    ]);
  });

  it('contacto: email y perfiles externos en pestaña nueva; sin teléfono', () => {
    const footer = renderFooter();
    const contact = within(footer).getByRole('region', { name: 'Contato' });
    expect(within(contact).getByRole('link', { name: 'hanzlhero@gmail.com' })).toHaveAttribute(
      'href',
      'mailto:hanzlhero@gmail.com',
    );
    for (const name of ['LinkedIn', 'GitHub', 'Behance']) {
      const link = within(contact).getByRole('link', { name: new RegExp(`^${name} `) });
      expect(link).toHaveAttribute('target', '_blank');
      expect(link.getAttribute('rel')).toContain('noopener');
    }
    expect(contact.querySelector('a[href^="tel:"]')).toBeNull();
  });

  it('autoría con el DevTag', () => {
    const footer = renderFooter();
    expect(within(footer).getByRole('link', { name: /gishikoDev — Linktree/ })).toHaveAttribute(
      'href',
      'https://linktr.ee/gishikoDev',
    );
  });
});
