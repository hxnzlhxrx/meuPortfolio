# assets.md — Registro de assets, origen y licencia

> Obligatorio por [ADR-0003](./adr/0003-jsr-style-ip.md): **todo** asset que entre en `src/` o `public/` se registra aquí antes de publicar.

## 1. Fuentes

| Asset               | Origen                               | Licencia    | Paquete                                                                |
| ------------------- | ------------------------------------ | ----------- | ---------------------------------------------------------------------- |
| Bungee              | Google Fonts (David Jonathan Ross)   | SIL OFL 1.1 | `@fontsource/bungee`                                                   |
| Rubik Burned        | Google Fonts (NaN, Hubert & Fischer) | SIL OFL 1.1 | `@fontsource/rubik-burned` (solo latin, ~99 KB; solo la frase del pie) |
| Bricolage Grotesque | Google Fonts (Mathieu Triay)         | SIL OFL 1.1 | `@fontsource-variable/bricolage-grotesque` (`opsz.css`)                |

Retiradas en ADR-0004: Bagel Fat One, Permanent Marker, Fredoka.

## 2. Imágenes

| Archivo                                                                                      | Origen                                                                                          | Licencia            | Estado                                | Acción                                      |
| -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------- | ------------------------------------- | ------------------------------------------- |
| `src/assets/img/perfil-1.webp`                                                               | `legacy/img/Perfil1.png` (foto propia), recorte 720×720, WebP q78                               | © Autor             | ✅ 16 KB (antes 644 KB)               | —                                           |
| `src/assets/img/perfil-2.webp`                                                               | `legacy/img/Perfil2.png` (foto propia), recorte 720×720, WebP q78                               | © Autor             | ✅ 25 KB (antes 837 KB)               | —                                           |
| `src/assets/img/perfil-3.webp`                                                               | `legacy/img/Perfil3.png` (foto propia), recorte 720×720, WebP q78                               | © Autor             | ✅ 40 KB (antes 2.8 MB)               | —                                           |
| `public/favicon.png` (48 px), `favicon-32.png`, `apple-touch-icon.png` (180 px, fondo tinta) | `legacy/img/shortcut.png` (avatar propio), recortado al círculo y reducido con Pillow (LANCZOS) | © Autor             | ✅ 5 KB / 3 KB / 45 KB (antes 1.4 MB) | —                                           |
| `public/og-image.jpg` (1200×630)                                                             | Captura del Hero del propio sitio (vista ES, foto propia), recorte 1.9:1 y JPEG q85 con Pillow  | © Autor             | ✅ 161 KB                             | —                                           |
| `legacy/img/bg*.jpg`                                                                         | Fondo legacy                                                                                    | ❓ confirmar origen | No se usa                             | Descartado (5–12 MB; sustituido por FX CSS) |
| `legacy/img/refresh*.png`                                                                    | Ícono legacy                                                                                    | ❓ confirmar origen | No se usa                             | Sustituido por ícono SVG propio             |

| `src/assets/img/projects/<id>-<n>-{560,1120}.webp` (14 capturas × 2 tamaños: dovela 1–5, concierge 1–3, checkflow 1–4, fogo 1–2) | Capturas de pantalla del autor (`Desktop/Capturas`) de sus propios proyectos: sitios publicados y presentaciones de Behance. Redimensionadas con Pillow (LANCZOS), WebP q74 | © Autor | ✅ 689 KB en total (5–74 KB c/u) | ⚠️ Las del Digital Concierge muestran la marca JW Marriott (proyecto conceptual no oficial): confirmar que se puede publicar |

## 3. Ilustraciones / SVG (por crear)

| Asset                                                                 | Descripción                          | Origen previsto | Fase  |
| --------------------------------------------------------------------- | ------------------------------------ | --------------- | ----- |
| `tag-signature.svg`                                                   | Firma "gishikoDev" en trazo de spray | Propio          | F2    |
| `deco-star.svg`, `deco-arrow.svg`, `deco-crown.svg`, `deco-wheel.svg` | Decoración de stickers y timeline    | Propio          | F2–F3 |
| `spray-underline.svg`                                                 | Subrayado irregular para nav activa  | Propio          | F2    |

Halftone, cintas, diagonales y bordes de papel rasgado son **CSS puro** (sin archivo). El concreto del tablero son `src/assets/textures/concrete.webp` (micro, 1024 px mostrado como mosaico de 512 px CSS, opaco sobre el violeta base: relieve iluminado, árido, arena y poros) y `src/assets/textures/concrete-macro.webp` (macro, mosaico de 1440 px en grises con alfa: moteado, llana, manchas, chorreados y fisuras). Ambos son propios (© Autor), calculados píxel a píxel con semillas fijas en `scripts/textures/concreteTexture.js` y codificados con Pillow (`npm run textures`), ≤ 160 KB cada uno (ADR-0006, enmiendas 7 y 8). Sustituyen a los SVG con filtros de la enmienda 7, que hacían ir el scroll a tirones, y antes a `stain.svg` (manchas en tono cuero); ambos eliminados. Las manchas del papel sucio son `src/assets/textures/stain-paper.svg` (fibras horizontales + motas de pulpa con `feTurbulence`, semillas fijas, propio, < 1 KB). El grano de impresión es `src/assets/textures/grain.svg` (ruido `feTurbulence` estático con semilla fija, propio, < 1 KB), usado solo como imagen de fondo en mosaico. Splats y goteos son trazados SVG propios generados por algoritmo con semillas fijas, generados en `components/fx/Splat/splatShape.js` y `components/fx/Drip/dripShape.js` (© Autor).

Silueta del DevTag de la pantalla de carga: `src/boot/devtagSilhouette.js`, los contornos de `</gishikoDev_>` en Bricolage Grotesque (wght 700, opsz 14.4, letter-spacing 0.035em, itálica sintética de 1/4) convertidos a trazados SVG con HarfBuzz y fontTools (`python -B scripts/logo/devtag_silhouette.py`; requiere `pip install fonttools brotli uharfbuzz`, solo para regenerarla). Es un logotipo propio (© Autor) hecho con una fuente SIL OFL 1.1: la OFL permite usar sus glifos en imágenes y logotipos, y el resultado no es una fuente ni se distribuye como tal. Olas, burbujas y ondas de la pantalla de carga son trazados propios generados en `src/boot/preloaderMarkup.js` (semilla fija).

Lata de spray de `SprayQuote`: dibujo SVG inline propio (rectángulos y círculos), con el monograma `</gM_>` en texto Bungee; se puede sustituir por el logo real de gishikoMichi cuando exista (© Autor).

## 4. Pipeline

- Fotos: exportar WebP (calidad 75–80) + PNG/JPG fallback opcional; `<img>` con `width`, `height`, `srcset`, `sizes`; Hero con `fetchpriority="high"`.
- SVG: optimizar con SVGO; íconos inline como componentes React si heredan `currentColor`.
- Nombres en kebab-case; Vite añade hash en build.

## 5. Checklist antes de release

- [ ] Ningún asset de SEGA/Jet Set Radio ni derivado directo.
- [ ] Cada fila tiene origen y licencia.
- [ ] Atribuciones requeridas incluidas en README.
- [ ] Imágenes dentro de presupuesto (architecture.md §6).

## 5. Íconos (hechos)

| Asset                                                                                                                                                                                                                             | Origen                                                                                                                                                 | Licencia                                                                                   | Estado                                          |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ | ----------------------------------------------- |
| `components/ui/Icon` — `mobile` (device-mobile), `web` (code), `ux` (pointer), `tools` (tool), `phone`, `email` (mail), `copy`, `menu` (menu-2), `close` (x), `external` (external-link), `globe` (world), `chevronDown`, `check` | [Tabler Icons](https://tabler.io/icons) v3.51.0, variante outline. Trazados copiados inline (sin dependencia), sin el rectángulo transparente de 24×24 | MIT © Paweł Kuna                                                                           | ✅ (sustituyen a los íconos propios anteriores) |
| `components/ui/Icon` — `github`, `linkedin`, `behance`, `figma` (brand-*)                                                                                                                                                         | Tabler Icons v3.51.0                                                                                                                                   | MIT © Paweł Kuna. Son logos de terceros: uso nominativo, solo para enlazar a esos perfiles | ✅                                              |

## Fondo animado ShapeWaves

`src/components/fx/ShapeWaves` — implementación propia (canvas 2D, sin dependencias) a partir de la configuración de referencia aportada por el autor (texto `</gishikoDev_>`, originalmente `</>`; figuras mixtas, celda 10 px, gris #929292 / blanco). La fuente pedida (Geist) no se carga: cae a `system-ui`. © Autor.

## Componente CardSwap (código de terceros)

`src/components/ui/CardSwap` — adaptado de **React Bits** (`CardSwap`, variante JS + CSS, licencia **MIT**, reactbits.dev). Cambios: modo espejo (`mirrored`, por defecto: las cartas avanzan hacia la derecha), temas papel/tinta con tokens semánticos, esquinas rectas, sin `@hugeicons/*` ni imágenes de ejemplo de Unsplash (no se añade ninguna dependencia ni asset externo), nombre accesible vía i18n, cartas de detrás `aria-hidden`, sin autoplay con `prefers-reduced-motion` y paralaje desactivado por defecto (anima `perspective-origin`). Usado en `sections/Projects` para las capturas de proyectos (registradas en §2).
