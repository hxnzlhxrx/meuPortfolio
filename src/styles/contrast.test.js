// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const tokensCss = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');

/** Lee los primitivos --pop-* directamente de tokens.css (fuente de verdad). */
const primitives = Object.fromEntries(
  [...tokensCss.matchAll(/--(pop-[\w-]+):\s*(#[0-9a-f]{6})/gi)].map(([, name, hex]) => [
    name,
    hex.toLowerCase(),
  ]),
);

/** Luminancia relativa WCAG 2.x */
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

const TEXT = 4.5;
const UI = 3;

/** Pares permitidos — docs/design_system.md §2.4: [primer plano, fondo, umbral] */
const PAIRS = [
  // Texto sobre papel y tinta
  ['ink-950', 'paper-50', TEXT],
  ['ink-950', 'paper-100', TEXT],
  ['ink-950', 'paper-200', TEXT],
  ['gray-700', 'paper-200', TEXT],
  ['paper-50', 'ink-950', TEXT],
  ['paper-50', 'ink-800', TEXT],
  ['gray-700', 'paper-50', TEXT],
  ['gray-400', 'ink-950', TEXT],
  // Rojo: texto de tinta en botones/etiquetas, en todo su degradado
  ['ink-950', 'accent-300', TEXT],
  ['ink-950', 'accent-500', TEXT],
  ['ink-950', 'accent-600', TEXT],
  // Rojo como UI (foco, sombras, FX) sobre tinta. Sobre el papel sucio queda en ~3:1:
  // allí el foco es de tinta y los textos rojos llevan contorno de tinta.
  ['accent-500', 'ink-950', UI],
  ['ink-950', 'paper-50', UI],
  // Lima y naranja: como texto/UI solo sobre tinta…
  ['lime-400', 'ink-950', TEXT],
  ['orange-400', 'ink-950', TEXT],
  // …y como fondo (todo el degradado) solo con texto de tinta
  ['ink-950', 'lime-300', TEXT],
  ['ink-950', 'lime-600', TEXT],
  ['ink-950', 'orange-300', TEXT],
  ['ink-950', 'orange-600', TEXT],
  // Púrpura (inverso de lima/naranja): como texto/UI solo sobre papel…
  ['purple-500', 'paper-50', TEXT],
  ['purple-500', 'paper-100', TEXT],
  // …como fondo (todo el degradado) con texto de papel, y muted en papel sombra
  ['paper-50', 'purple-450', TEXT],
  ['paper-50', 'purple-500', TEXT],
  ['paper-50', 'purple-600', TEXT],
  ['paper-200', 'purple-500', TEXT],
  // …y sobre tinta en su versión neón, con texto de tinta en todo el degradado neón
  ['purple-300', 'ink-950', TEXT],
  ['ink-950', 'purple-200', TEXT],
  ['ink-950', 'purple-300', TEXT],
  ['ink-950', 'purple-400', TEXT],
];

describe('contraste de tokens (WCAG 2.2 AA)', () => {
  it('encuentra los primitivos en tokens.css', () => {
    expect(Object.keys(primitives).length).toBeGreaterThanOrEqual(8);
  });

  it.each(PAIRS)('%s sobre %s ≥ %s:1', (fg, bg, min) => {
    const a = primitives[`pop-${fg}`];
    const b = primitives[`pop-${bg}`];
    expect(a, `falta --pop-${fg}`).toBeDefined();
    expect(b, `falta --pop-${bg}`).toBeDefined();
    expect(contrastRatio(a, b)).toBeGreaterThanOrEqual(min);
  });

  it.each(['lime-400', 'orange-400'])('prohibido: %s sobre crema (ni texto ni UI)', (color) => {
    expect(contrastRatio(primitives[`pop-${color}`], primitives['pop-paper-50'])).toBeLessThan(UI);
  });

  it('prohibido: púrpura 500 sobre tinta (se usa el neón)', () => {
    expect(contrastRatio(primitives['pop-purple-500'], primitives['pop-ink-950'])).toBeLessThan(UI);
  });

  it('prohibido: texto de papel sobre el rojo no alcanza AA (se usa tinta)', () => {
    expect(contrastRatio(primitives['pop-paper-50'], primitives['pop-accent-500'])).toBeLessThan(
      TEXT,
    );
  });
});
