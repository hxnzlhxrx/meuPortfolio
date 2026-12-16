// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { preloaderMarkup } from '../../src/boot/preloaderMarkup.js';
import { MARKER, inlinePreloader, minifyCss } from './inlinePreloader.js';

// Entorno node: el plugin ubica preloader.css con import.meta.url (en jsdom no es file://)
const css = readFileSync(resolve('src/boot/preloader.css'), 'utf8');
const indexHtml = readFileSync(resolve('index.html'), 'utf8');

describe('inlinePreloader', () => {
  it('index.html marca dónde va la pantalla de carga y arranca con la app en pausa', () => {
    expect(indexHtml.split(MARKER)).toHaveLength(2);
    expect(indexHtml).toMatch(/<html lang="pt-BR" data-boot>/);
    expect(indexHtml.indexOf(MARKER)).toBeLessThan(indexHtml.indexOf('<div id="root">'));
  });

  it('sustituye el marcador por el marcado y añade el CSS en el <head>', () => {
    const { html, tags } = inlinePreloader().transformIndexHtml(indexHtml);
    expect(html).not.toContain(MARKER);
    expect(html).toContain(preloaderMarkup());
    expect(tags).toEqual([{ tag: 'style', children: minifyCss(css), injectTo: 'head' }]);
  });

  it('deja intacto un HTML sin marcador', () => {
    expect(inlinePreloader().transformIndexHtml('<p>hola</p>')).toBe('<p>hola</p>');
  });

  it('minifica sin romper calc() ni las listas de valores', () => {
    const min = minifyCss(css);
    expect(min).not.toMatch(/\/\*|\n/);
    expect(min).toContain('calc(var(--boot-w) * var(--u) * 1.05)');
    expect(min).toContain('cubic-bezier(0.16,1,0.3,1)');
  });

  it('cada clase del marcado tiene estilos', () => {
    const classes = new Set(preloaderMarkup().match(/boot__[\w-]+/g));
    for (const name of classes) expect(css, name).toContain(`.${name}`);
  });
});
