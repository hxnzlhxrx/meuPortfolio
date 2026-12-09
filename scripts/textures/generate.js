/**
 * Escribe las texturas de concreto del tablero en src/assets/textures/ (npm run textures).
 * Deterministas: volver a ejecutarlo sin cambiar el generador da los mismos archivos.
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildMacroSvg, buildMicroSvg, TEXTURE_BUDGET } from './concreteTexture.js';

const out = (name) => fileURLToPath(new URL(`../../src/assets/textures/${name}`, import.meta.url));

for (const [name, svg] of [
  ['concrete.svg', buildMicroSvg()],
  ['concrete-macro.svg', buildMacroSvg()],
]) {
  const bytes = Buffer.byteLength(svg);
  if (bytes > TEXTURE_BUDGET) {
    throw new Error(`${name}: ${bytes} B supera el presupuesto de ${TEXTURE_BUDGET} B`);
  }
  writeFileSync(out(name), svg);
  console.log(`${name}: ${(bytes / 1024).toFixed(1)} KB`);
}
