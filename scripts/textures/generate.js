/**
 * Calcula las texturas de concreto del tablero y las guarda como WebP en
 * src/assets/textures/ (npm run textures). Deterministas: mismos píxeles en cada ejecución.
 * La codificación WebP la hace Pillow (scripts/textures/encode_webp.py): solo hace falta
 * Python con Pillow para regenerarlas, no para compilar el sitio.
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOARD_BASE, renderMacro, renderMicro, TEXTURE_BUDGET, toRGBA } from './concreteTexture.js';

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const python = process.env.PYTHON ?? 'python';
const work = mkdtempSync(join(tmpdir(), 'concrete-'));

try {
  // Micro opaco sobre el violeta base; macro con alfa (va encima)
  for (const [name, canvas, base, quality, alphaQuality] of [
    ['concrete.webp', renderMicro(), BOARD_BASE, 72, 100],
    ['concrete-macro.webp', renderMacro(), undefined, 72, 55],
  ]) {
    const raw = join(work, `${name}.rgba`);
    writeFileSync(raw, toRGBA(canvas, base));
    const out = here(`../../src/assets/textures/${name}`);
    const result = spawnSync(
      python,
      [
        here('./encode_webp.py'),
        raw,
        String(canvas.size),
        String(canvas.size),
        out,
        String(quality),
        String(alphaQuality),
        base ? 'opaque' : 'alpha',
      ],
      { stdio: 'inherit' },
    );
    if (result.status !== 0) throw new Error(`No se pudo codificar ${name} (¿Python con Pillow?)`);
    const bytes = statSync(out).size;
    if (bytes > TEXTURE_BUDGET) {
      throw new Error(`${name}: ${bytes} B supera el presupuesto de ${TEXTURE_BUDGET} B`);
    }
    console.log(`${name}: ${canvas.size}×${canvas.size} px, ${(bytes / 1024).toFixed(1)} KB`);
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
