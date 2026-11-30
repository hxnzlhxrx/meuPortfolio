// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const SRC = fileURLToPath(new URL('..', import.meta.url));

/** Todos los .module.css bajo src/ */
function moduleFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return moduleFiles(path);
    return entry.name.endsWith('.module.css') ? [path] : [];
  });
}

const KEYWORDS = new Set([
  'none',
  'infinite',
  'linear',
  'both',
  'backwards',
  'forwards',
  'alternate',
  'reverse',
  'normal',
  'running',
  'paused',
  'ease',
  'ease-in',
  'ease-out',
  'ease-in-out',
]);

/**
 * CSS Modules renombra los nombres de animación usados en un .module.css; si los
 * @keyframes viven en un CSS global, el nombre no coincide y la animación no corre
 * (le pasó a la cinta de tecnologías). Cada módulo debe definir sus keyframes.
 */
describe('keyframes en CSS Modules', () => {
  it.each(moduleFiles(SRC).map((file) => [file.slice(SRC.length), file]))(
    '%s define las animaciones que usa',
    (_name, file) => {
      const css = readFileSync(file, 'utf8');
      const defined = new Set([...css.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]));
      const used = [...css.matchAll(/animation(?:-name)?\s*:\s*([^;]+);/g)]
        .flatMap((m) => m[1].split(/[\s,]+/))
        .filter((token) => /^[a-z][\w-]*$/i.test(token) && !KEYWORDS.has(token));
      for (const name of used) expect(defined, `falta @keyframes ${name}`).toContain(name);
    },
  );
});
