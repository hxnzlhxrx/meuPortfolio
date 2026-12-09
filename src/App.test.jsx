import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import i18n, { CHOICE_KEY } from '@/i18n';
import App from './App.jsx';

// Render completo de la página (4 pilas CardSwap y 14 capturas): en máquinas lentas pasa de
// los 5 s por defecto de Vitest.
describe('App — criterios de aceptación F1 (docs/requirements.md §4)', { timeout: 20000 }, () => {
  beforeEach(async () => {
    await act(() => i18n.changeLanguage('pt'));
  });

  it('CA-1.3: un único h1 con nombre accesible "Hansel Hernandez"', () => {
    render(<App />);
    const h1s = screen.getAllByRole('heading', { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0]).toHaveAccessibleName('Hansel Hernandez');
  });

  it('CA-1.4: los CTAs del Hero apuntan a #projetos y #contato, y los destinos existen', () => {
    const { container } = render(<App />);
    expect(screen.getByRole('link', { name: 'Ver projetos' })).toHaveAttribute('href', '#projetos');
    expect(screen.getByRole('link', { name: 'Entrar em contato' })).toHaveAttribute(
      'href',
      '#contato',
    );
    expect(container.querySelector('#projetos')).not.toBeNull();
    expect(container.querySelector('#contato')).not.toBeNull();
  });

  it('Hero: una línea para clientes bajo el título lleva a Serviços', () => {
    const { container } = render(<App />);
    const hero = container.querySelector('#top');
    expect(hero).toHaveTextContent(/sob medida para pessoas e empresas/);
    expect(within(hero).getByRole('link', { name: /^Ver serviços/ })).toHaveAttribute(
      'href',
      '#servicos',
    );
    expect(container.querySelector('#servicos')).not.toBeNull();
  });

  it('CA-1.5: cambiar a EN traduce, actualiza <html lang> y aria-pressed', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByText('Olá, eu sou')).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('pt-BR');

    // El selector vive en la tarjeta que abre el botón del globo
    await user.click(screen.getByRole('button', { name: /Idioma/ }));
    const switcher = screen.getByRole('group', { name: 'Idioma' });
    const en = within(switcher).getByRole('button', { name: /^EN\b/ });
    await user.click(en);

    expect(screen.getByText("Hi, I'm")).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('en');
    expect(document.title).toBe('Hansel Hernandez — Full Stack & Mobile Developer');

    const globe = screen.getByRole('button', { name: 'EN — Language: English' });
    await user.click(globe);
    expect(
      within(screen.getByRole('group', { name: 'Language' })).getByRole('button', {
        name: /^EN\b/,
      }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /^PT\b/ })).toHaveAttribute('aria-pressed', 'false');
    window.localStorage.removeItem(CHOICE_KEY);
  });

  it('CA-1.8: la decoración del Hero está oculta a tecnologías de asistencia', () => {
    const { container } = render(<App />);
    const hero = container.querySelector('#top');
    const decorative = hero.querySelectorAll('[aria-hidden="true"]');
    // tramas + splat + pincel + firma
    expect(decorative.length).toBeGreaterThanOrEqual(4);
    // El marquee de tecnologías (fuera del bento) no expone texto al árbol de accesibilidad
    const marquee = [...document.body.querySelectorAll('span')].find(
      (node) => node.textContent === 'Figma' && !node.closest('main'),
    );
    expect(marquee.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('CA-1.9: el primer elemento enfocable es el skip link hacia #conteudo', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.tab();
    expect(document.activeElement).toHaveTextContent('Pular para o conteúdo');
    expect(document.activeElement).toHaveAttribute('href', '#conteudo');
    expect(document.getElementById('conteudo')).not.toBeNull();
  });

  it('ADR-0005 enm. 1: cada viñeta tiene una escena con al menos un plano de parallax', () => {
    const { container } = render(<App />);
    const cells = container.querySelectorAll('main > section [data-cell]');
    // 5 grupos de habilidades (con Análisis de datos) + 6 proyectos + Contacto en 2 viñetas
    // + Serviços (intro + 4 servicios) + Processo (pasos, motivos, preguntas frecuentes)
    expect(cells.length).toBe(26);
    for (const cell of cells) {
      expect(cell.querySelector(':scope > [data-depth]')).not.toBeNull();
    }
  });

  it('ADR-0005: cada sección del bento es un <section> nombrado, en orden de lectura', () => {
    const { container } = render(<App />);
    const ids = [...container.querySelectorAll('main > section')].map((s) => s.id);
    expect(ids).toEqual([
      'top',
      'sobre',
      'servicos',
      'habilidades',
      'projetos',
      'processo',
      'formacao',
      'contato',
    ]);
    for (const section of container.querySelectorAll('main > section')) {
      const label = document.getElementById(section.getAttribute('aria-labelledby'));
      expect(label).not.toBeNull();
    }
    // Splats y goteos son decoración pura
    for (const fx of container.querySelectorAll('[data-fx]')) {
      expect(fx).toHaveAttribute('aria-hidden', 'true');
    }
  });

  it('RF-06: Proyectos lista 6 proyectos con título h3, métricas y capturas con alt', () => {
    render(<App />);
    const section = document.getElementById('projetos');
    const articles = within(section).getAllByRole('article');
    expect(articles).toHaveLength(6);
    // El destacado va primero
    expect(within(articles[0]).getByRole('heading', { level: 3 })).toHaveTextContent(
      'Dovela Seguros',
    );
    expect(
      within(section).getByRole('heading', { level: 3, name: 'CheckFlow' }),
    ).toBeInTheDocument();
    expect(within(section).getByText('-40%')).toBeInTheDocument();
    // Capturas: una pila CardSwap por proyecto con capturas (Dovela 5, Concierge 3,
    // CheckFlow 4, Fogo & Fritas 2); Ponto y Recompensas no tienen
    const decks = within(section).getAllByRole('region', { name: /^Capturas de / });
    expect(decks.map((deck) => deck.querySelectorAll('img').length)).toEqual([5, 3, 4, 2]);
    expect(decks[0]).toHaveAccessibleName(/Dovela Seguros/);
    // El destacado equilibra su altura con 6 funcionalidades destacadas
    const highlights = within(articles[0]).getByRole('region', { name: 'Destaques' });
    expect(within(highlights).getAllByRole('listitem')).toHaveLength(6);
    for (const shot of section.querySelectorAll('img')) {
      expect(shot).toHaveAttribute('loading', 'lazy');
      expect(shot.getAttribute('alt')).toMatch(/\S/);
    }
  });

  it('RF-13: los enlaces de proyecto abren en pestaña nueva y nombran su proyecto', () => {
    render(<App />);
    const dovela = document.getElementById('proj-dovela').closest('article');
    const demo = within(dovela).getByRole('link', { name: /^Ver ao vivo — Dovela Seguros/ });
    expect(demo).toHaveAttribute('href', 'https://dovelaseguros.vercel.app/index.html');
    expect(demo).toHaveAttribute('target', '_blank');
    expect(demo).toHaveAttribute('rel', expect.stringContaining('noopener'));
    expect(demo).toHaveAccessibleName(/abre em nova aba/);
    expect(within(dovela).getByRole('link', { name: /^GitHub — Dovela Seguros/ })).toHaveAttribute(
      'href',
      'https://github.com/hxnzlhxrx/PortalSegurosDovela',
    );

    const fogo = document.getElementById('proj-fogo').closest('article');
    expect(within(fogo).getAllByRole('link')).toHaveLength(2);
    // El prototipo de Figma va primero (botón principal) y Behance después
    const figma = within(fogo).getByRole('link', { name: /^Figma — Fogo & Fritas/ });
    expect(figma).toHaveAttribute(
      'href',
      expect.stringContaining('figma.com/design/k0mqQnicyFiVndLDCq6VY4'),
    );
    expect(figma).toHaveAttribute('target', '_blank');
    expect(within(fogo).getAllByRole('link')[0]).toBe(figma);
    expect(within(fogo).getByRole('link', { name: /^Behance — Fogo & Fritas/ })).toHaveAttribute(
      'href',
      expect.stringContaining('behance.net/gallery/227411343'),
    );

    // Sin URLs, sin lista de enlaces
    const ponto = document.getElementById('proj-ponto').closest('article');
    expect(within(ponto).queryAllByRole('link')).toHaveLength(0);
  });

  it('RF-10: los enlaces externos de contacto abren en pestaña nueva y lo anuncian', () => {
    render(<App />);
    // CTA "Ver meus projetos no GitHub" + canal GitHub
    const contact = document.getElementById('contato');
    const githubLinks = within(contact).getAllByRole('link', { name: /GitHub/ });
    expect(githubLinks).toHaveLength(2);
    for (const github of githubLinks) {
      expect(github).toHaveAttribute('target', '_blank');
      expect(github).toHaveAttribute('rel', expect.stringContaining('noopener'));
      expect(github).toHaveAccessibleName(/abre em nova aba/);
    }
    expect(screen.getByRole('link', { name: /^Email/ })).toHaveAttribute(
      'href',
      'mailto:hanzlhero@gmail.com',
    );
  });

  it('Contacto: la CTA a todo el ancho ofrece contar un proyecto y ver los proyectos', () => {
    render(<App />);
    const section = document.getElementById('contato');
    expect(within(section).getByRole('heading', { level: 2 })).toHaveAccessibleName(
      'Vamos conversar?',
    );
    // Email con asunto y guía ya escritos (el cliente no parte de una hoja en blanco)
    const cta = within(section).getByRole('link', { name: 'Conte sobre seu projeto' });
    expect(cta.getAttribute('href')).toMatch(/^mailto:hanzlhero@gmail\.com\?subject=.+&body=.+/);
    expect(
      within(section).getByRole('link', { name: /Ver meus projetos no GitHub/ }),
    ).toHaveAttribute('href', 'https://github.com/hxnzlhxrx');
    expect(
      within(section).getByRole('complementary', { name: 'Onde me encontrar' }),
    ).toBeInTheDocument();
  });

  it('RF-04: cambiar de foto rota la imagen y anuncia el cambio', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByRole('img', { name: /\(1 de 3\)/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Trocar foto' }));
    expect(screen.getByRole('img', { name: /\(2 de 3\)/ })).toBeInTheDocument();
    // Hay dos regiones de aviso (foto y contacto): basta con que una lo anuncie
    expect(screen.getAllByRole('status').map((s) => s.textContent)).toContain(
      'Foto de perfil atualizada!',
    );
  });

  it('RF-02: la navegación principal enlaza las 6 secciones', () => {
    render(<App />);
    const nav = screen.getByRole('navigation', { name: 'Navegação principal' });
    const hrefs = within(nav)
      .getAllByRole('link')
      .map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual([
      '#sobre',
      '#servicos',
      '#habilidades',
      '#projetos',
      '#formacao',
      '#contato',
    ]);
  });
});
