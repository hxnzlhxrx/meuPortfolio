import { readFileSync } from 'node:fs';
import { relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { preloaderMarkup } from '../../src/boot/preloaderMarkup.js';

const CSS_FILE = fileURLToPath(new URL('../../src/boot/preloader.css', import.meta.url));
export const MARKER = '<!-- preloader -->';

/** Minificado mínimo y seguro para preloader.css: sin comentarios ni espacios sobrantes. */
export function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,>])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}

/**
 * Plugin de Vite: pinta la pantalla de carga "water fill" con el HTML, antes que el JS.
 * Sustituye el marcador de index.html por el marcado de src/boot/preloaderMarkup.js y añade
 * src/boot/preloader.css en un <style> del <head>. En desarrollo, editar el CSS recarga.
 */
export function inlinePreloader() {
  return {
    name: 'inline-preloader',
    configureServer(server) {
      server.watcher.add(CSS_FILE);
      server.watcher.on('change', (file) => {
        if (relative(CSS_FILE, file) === '') server.ws.send({ type: 'full-reload' });
      });
    },
    transformIndexHtml(html) {
      if (!html.includes(MARKER)) return html;
      return {
        html: html.replace(MARKER, preloaderMarkup()),
        tags: [
          { tag: 'style', children: minifyCss(readFileSync(CSS_FILE, 'utf8')), injectTo: 'head' },
        ],
      };
    },
  };
}
