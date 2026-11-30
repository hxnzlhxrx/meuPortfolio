# ADR-0004 — Dirección pop-art monocromo con Bungee y un solo acento

- **Estado:** Aceptado · 2026-11-25 · Reemplaza las decisiones de color y tipografía de la v0.1 (paleta neón multicolor, Bagel Fat One / Permanent Marker / Fredoka)
- **Contexto:** El autor rechazó la tipografía redondeada tipo bubble ("horrorosa") y pidió: fondos monocromáticos; letras cuadradas, puntiagudas, corpóreas y con peso; puntillismo pop-art; líneas halftone de trazo grueso y pinceladas de colores llamativos. Se publicó una muestra con 4 candidatas (`docs/specimens/tipografia-popart.html`: Dela Gothic One, Bungee, Black Ops One, Bangers) y 3 modelos de fondo.

## Decisión (elegida por el autor)

1. **Tipografía display: Bungee.** Cuerpo y UI: **Archivo** (400/600/800).
2. **Fondos: blanco y negro (papel / tinta) + 1 acento.** Las secciones alternan papel y tinta; el color solo aparece en pinceladas, stickers, botones, etiquetas, extrusiones y foco.
3. **Acento: rojo pop `#E3120B`**, el rojo clásico de la impresión pop. Elegido sobre amarillo/magenta porque funciona como UI tanto sobre papel como sobre tinta y admite texto blanco con AA (4.7:1). Es un único token: se cambia en `--pop-accent-500/700`.
4. **Lenguaje gráfico:** puntos Ben-Day y líneas halftone monocromas, pinceladas SVG con borde de brocha seca, puntillismo dentro de las letras corpóreas, foto en B/N con trama roja, esquinas rectas con cortes en punta.
5. Se mantiene el espíritu street-art/JSR (letras corpóreas, inclinaciones, stickers, cinta en marquee) y ADR-0003 (sin IP de SEGA).

## Consecuencias

- ✅ Identidad más gráfica y sobria; el contenido se lee mejor sobre fondos neutros.
- ✅ Dos familias en lugar de tres: menos peso de fuentes.
- ✅ Contraste más fácil de garantizar: solo 8 primitivos.
- ⚠️ Con un solo acento, la jerarquía depende más de la escala tipográfica y del contraste papel/tinta.
- ⚠️ Bungee es menos puntiaguda que Dela Gothic One; la "punta" se refuerza con cortes diagonales, `skewX` y la extrusión.

## Enmienda 1 · 2026-11-25 — grano, papel rasgado y radio de sticker

A propuesta del autor se valoraron tres retoques; se adoptan los dos que encajan y se acota el tercero:

1. **Grano de impresión** en todas las viñetas (textura SVG estática en mosaico, 4–7 % de opacidad, invertida en tinta). Hace físico el papel sin bajar el contraste del texto.
2. **Papel rasgado (wheatpaste)** solo en 3–5 piezas sueltas (hoy: saludo, tagline, foto y firma del Hero). Borde fijo con `clip-path` y fibra blanca; nunca en viñetas enteras, para no competir con splats y goteos.
3. **Radios moderados en todo: rechazados.** Convertirían el bento en un dashboard SaaS y contradicen las formas cuadradas y puntiagudas. Solo se admite `--radius-sticker` (3 px) en piezas troqueladas sueltas; viñetas y botones siguen rectos.

## Enmienda 2 (2026-11-25) — texto en Bricolage Grotesque

El autor pide conservar Bungee y pasar el texto a una sans estilizada **con ink traps**. Archivo se sustituye por **Bricolage Grotesque** (OFL 1.1, Fontsource variable, `opsz.css`: ejes de peso 200–800 y de tamaño óptico, unos 77 KB del subset latin).

- **Ink traps:** con `font-optical-sizing: auto`, los cortes de texto (≈ 12–24 px) muestran las ink traps marcadas y los grandes las suavizan.
- **Pesos:** se mantienen 400/600/800, sin cambios en componentes.
- **Respaldo:** `Segoe UI`/Arial.
- **Dependencia:** se retira `@fontsource/archivo`.
