# ADR-0006 — Paleta street-pop: tres protagonistas, tablero manchado y glow púrpura

- **Estado:** aceptada (2026-11-25). Sustituye la regla de color de ADR-0004 (monocromo + 1 acento); tipografía, formas y radios de ADR-0004 siguen vigentes.

## Contexto

El autor pide ampliar la paleta con lima `rgb(204 255 53)`, crema `rgb(255 253 219)`, tinta `rgb(35 34 34)` y amarillo `rgb(252 227 35)`, además del rojo. Pide que **ningún color sea más protagonista que otro** y que **cada viñeta use su propia versión de la paleta**. El tablero debe tener degradados diagonales manchados de grises y marrones, con glows púrpura sutiles.

## Decisión

1. **Primitivos** (`tokens.css`):
   - crema `--pop-paper-50 #fffddb`, que sustituye al papel anterior;
   - tinta `--pop-ink-950 #232222`;
   - rojo `--pop-accent-500`;
   - lima `--pop-lime-400 #ccff35`;
   - amarillo `--pop-yellow-400 #fce323`;
   - sombras de extrusión `-700` para cada uno;
   - grises/marrones del tablero `stone-*` y `umber-*`;
   - violeta del glow.
2. **Color protagonista por viñeta:** `BentoCell` recibe `pop` (`red | lime | yellow | ink`), que se escribe como `data-pop`. Esto define `--pop`, `--pop-shade` y `--on-pop`. Lo heredan:
   - goteos, splats, tramas y pinceladas;
   - la sombra dura de hover;
   - la extrusión y el relleno "accent" de los títulos;
   - etiquetas, stickers y botones;
   - subrayados y cifras.
3. **Superficies:** `data-tone` admite `paper | ink | accent | lime | yellow`.
4. **Reparto actual:** pensado para que rojo, lima y amarillo sumen un peso parecido entre fondos y protagonistas.

| Viñeta               | Fondo            | Protagonista     |
| -------------------- | ---------------- | ---------------- |
| Hero                 | crema            | rojo             |
| Foto                 | amarillo         | tinta            |
| Sobre mí             | tinta            | lima             |
| Habilidades (título) | lima             | rojo             |
| Mobile               | tinta            | amarillo         |
| Web                  | rojo             | lima             |
| UX                   | lima             | rojo             |
| Proyecto destacado   | crema            | rojo             |
| Proyecto 2 / 3       | tinta / amarillo | amarillo / tinta |
| Formación            | crema            | tinta            |
| Contacto             | rojo             | lima             |

5. **Chrome global repartido:**
   - filete tricolor en la cabecera;
   - subrayado de navegación, skip link y toast en amarillo;
   - idioma activo y selección de texto en lima;
   - en el pie, marca en lima y lema en amarillo.
6. **Tablero:** `body` con `--board-gradient`, un degradado diagonal de 135° entre piedra y tierra. Encima va `stain.svg` en mosaico, con manchas de ruido de baja frecuencia.
7. **Glow púrpura** (`--glow-purple-s/-m`, `--glow-purple-drop`):
   - permanente y sutil en las viñetas de tinta;
   - mayor en hover/foco;
   - en los títulos lima y amarillos.
   - Es solo luz: nunca es texto ni portador de información.

## Contraste (verificado en `src/styles/contrast.test.js`)

- **Lima y amarillo sobre crema** no alcanzan el mínimo (1.1–1.3:1). Por eso, sobre crema solo se usan como protagonista el **rojo o la tinta**, y el test lo prohíbe explícitamente.
- **Lima y amarillo como texto:** solo sobre tinta (13.5 y 12.2:1).
- **Lima y amarillo como fondo:** solo con texto de tinta (≥ 12:1) y muted gris oscuro (≥ 7:1).
- **Protagonista sobre fondos de color:**
  - lima o amarillo sobre rojo: 4.1 / 3.7:1, válido como UI y texto grande;
  - rojo sobre lima o amarillo: 3.9 / 3.7:1, igual.
- **Rojo sobre tinta:** 3.3:1, solo UI o texto grande. En "Sobre mí" el título usa el protagonista lima.

## Consecuencias

- Para cambiar el color de una viñeta basta con cambiar `tone`/`pop` en la sección, sin tocar CSS.
- Los componentes ya no consumen `--color-accent` directamente, sino `--pop`. El rojo global solo queda como foco y como valor por defecto de `--pop`.

## Enmienda 1 (2026-11-25) — vuelta al monocromo

Con viñetas de colores el resultado no convencía al autor. Se conserva el concepto monocromo:

- **Viñetas:** solo papel `#fffdf5` y tinta `#0a0a0a` (los valores originales), con grano más suave: opacidad 0,05 en papel y 0,045 en tinta. `data-tone` `lime`/`yellow`/`accent` siguen disponibles, pero ninguna sección los usa.
- **Rojo, lima y amarillo:** solo como acento, mediante `data-pop` → `--pop`, en títulos, botones, etiquetas, sombras de hover y FX. Reparto actual:
  - papel: siempre rojo;
  - tinta: lima o amarillo.
- **Tablero:** degradado diagonal manchado entre grises (`stone-*`) y marrón cuero (`leather-500 #7a4b2c`, `leather-800 #432a1b`). Las manchas de `stain.svg` pasan a tono cuero.

| Viñeta               | Fondo                 | Acento                 |
| -------------------- | --------------------- | ---------------------- |
| Hero                 | papel                 | rojo                   |
| Foto                 | tinta                 | amarillo               |
| Sobre mí             | tinta                 | lima                   |
| Habilidades (título) | papel                 | rojo                   |
| Mobile / Web / UX    | tinta / papel / tinta | amarillo / rojo / lima |
| Proyecto destacado   | papel                 | rojo                   |
| Proyecto 2 / 3       | tinta / papel         | amarillo / rojo        |
| Formación            | tinta                 | lima                   |
| Contacto             | tinta                 | amarillo               |

## Enmienda 2 (2026-11-25) — rojo y naranja nuevos, degradados radiales

- **Rojo:** `#ff2d34`, es decir `rgb(255 45 52)`.
  - El papel sobre él da 3,6:1, así que el texto sobre rojo pasa a **tinta** (5,4:1; `--color-on-accent`).
  - Como UI sobre papel queda en 3,6:1 y sobre tinta en 5,4:1.
- **Naranja:** `#ff7607`, es decir `rgb(255 118 7)`, sustituye al amarillo en tokens, `data-pop`/`data-tone` y props (`orange`).
  - Sobre papel da 2,6:1, así que va solo en viñetas de tinta, igual que la lima.
- **Degradados radiales amplios** con subtono propio para cada color.
  - Tokens: `--grad-accent`, `--grad-lime`, `--grad-orange`, `--grad-ink`. En cada viñeta, `--pop-grad`, `--pop-light` y `--pop-deep`.
  - Recorrido: luz arriba a la izquierda (`-300`), base al 48 % y subtono profundo (`-600`).
  - Se aplican a botones, etiquetas, stickers, toast, skip link, idioma activo, relleno de títulos de color (copia `::before` con `background-clip: text` sobre el relleno plano), splats y goteos (`<radialGradient>` SVG con `useId`).
  - Los extremos de cada degradado se validan contra el texto de tinta en `contrast.test.js`.

## Enmienda 3 (2026-11-25) — glow solo en hover

El glow púrpura de las viñetas aparece **solo con hover/foco**; las viñetas de tinta en reposo llevan únicamente el filete papel. Los títulos lima/naranja conservan su glow.

## Enmienda 4 (2026-11-25) — blanco sucio con textura

- **Papel** `#ebe6da` (blanco sucio) con luz `#f3efe6` y sombra `#d9d2c3`. El alma del papel rasgado pasa a `#f6f3ea`. Ya no queda blanco puro.
- **Textura de las superficies de papel** (viñetas, etiquetas, stickers, botón ghost, enlaces de contacto, piezas del Hero), todo vía `--paper-bg`:
  - textura de papel (`stain-paper.svg`, mosaico de 320 px): fibras finas horizontales y motas de pulpa en gris pardo, con alfa muy bajo. La primera versión, con las manchas del tablero, parecía nubes;
  - un degradado diagonal muy suave (la sombra al 40 %);
  - el grano de `.fx-grain` encima.
- **Contraste:** el rojo sobre este papel queda en unos 3:1.
  - El foco dentro de viñetas de papel pasa a **tinta**.
  - Los títulos y cifras rojos ya llevan contorno de tinta.
  - La tinta sobre el papel da 15,9:1 y el gris 700, 7,3:1.

## Enmienda 5 (2026-11-25) — tablero más sutil

El degradado del tablero baja de siete bandas a cuatro paradas cercanas, con el cuero mezclado con el gris (`color-mix`). Las manchas de `stain.svg` bajan su alfa a casi la mitad. Se mantiene la diagonal de 135° con manchas.

## Enmienda 6 (2026-11-25) — púrpura como cuarto protagonista

El autor añade el púrpura `rgb(119 52 196)` (`#7734c4`) con el mismo peso que el rojo, la lima y el naranja.

- **Contraste inverso al de lima/naranja:** sobre papel da 5,5:1 y sobre tinta solo 2,9:1. Por eso tiene dos formas: el **500** (texto/UI sobre papel y fondo con texto de papel, degradado 450 → 500 → 600) y el **neón** (200–400, texto/UI sobre tinta y fondo con texto de tinta). En una viñeta de tinta, `data-pop="purple"` usa el neón automáticamente (`base.css`).
- **Integración igual que el resto:** primitivos `--pop-purple-*`, semánticos `--color-purple*`, `--grad-purple`/`--grad-purple-neon`, `data-pop="purple"`, `data-tone="purple"`, `fill="purple"` en `GraffitiTitle`, `color="purple"` en `Tag`.
- **Reparto:** rojo 3 viñetas (Hero, proyecto 2, Web), lima 3 (Sobre, Mobile, UX/UI), naranja 4 (Hero foto, Contacto, proyectos 1 y 3), púrpura 3 (título de Habilidades, título de Proyectos, Formación).
- **Header:** el filete pasa a cuatro franjas iguales y cada enlace de la nav tiene su pincelada: rojo, lima, naranja, púrpura neón y, de nuevo, rojo.
- El glow púrpura (`--pop-violet-500`, solo luz) se mantiene por ahora.
- Pares verificados en `contrast.test.js`.

## Enmienda 7 (2026-12-09) — tablero tinta violeta + concreto procedural

A petición del autor: el marrón cuero del tablero no encajaba con el sistema (papel/tinta + rojo, lima, naranja y púrpura). Sustituye al tablero de las enmiendas 1 y 5.

- **Color base "tinta violeta":** casi negro con subtono púrpura. Primitivos `--pop-night-950 #121017`, `--pop-night-900 #1d1826` y `--pop-night-800 #2a2136` (sustituyen a `--pop-stone-*` y `--pop-leather-*`). Semántico `--color-board`. `--board-gradient` mantiene la diagonal de 135° con pocas paradas cercanas. Enlaza con el glow púrpura y deja que los cuatro protagonistas resalten más.
- **Textura de concreto procedural** (sustituye a `stain.svg`). Dos mosaicos generados por `scripts/textures/concreteTexture.js` (`npm run textures`, semillas fijas, no se editan a mano):
  - `concrete.svg` (micro, 512 px): microrrelieve iluminado (`feDiffuseLighting` sobre un mapa de alturas, luz desde arriba a la izquierda), picado fino, árido claro (cuarzo) y oscuro (basalto) con bordes nítidos, arena, y ~170 poros por muestreo Poisson-disc con suelo iluminado;
  - `concrete-macro.svg` (macro, 1440 px): moteado del cemento, barrido de llana, manchas de humedad y eflorescencia con bordes deformados, chorreados verticales y fisuras capilares (paseo aleatorio con inercia, micro-zigzag, ancho variable que se afina en las puntas, ramas, labio de luz) más una red fina de cuarteado.
  - Tamaños no múltiplos: el patrón combinado no se repite a la vista.
- **Neutra:** todo son grises con alfa, así que el violeta la tiñe y no añade un color nuevo.
- **Sin costuras:** ruido con `stitchTiles`; la iluminación y los desplazamientos trabajan sobre el ruido repetido con `feTile` fuera del mosaico; la geometría que cruza un borde se repite al otro lado. Cubierto por `scripts/textures/concreteTexture.test.js`.
- **Coste:** ≤ 32 KB por archivo sin comprimir (~10 KB con gzip). El navegador rasteriza cada mosaico una vez (imagen de fondo, no un filtro en vivo).
- **Contraste:** ningún texto va directo sobre el tablero (las viñetas, el header de cristal y el footer tienen superficie propia). No cambian los pares de `contrast.test.js`.

## Enmienda 8 (2026-12-09) — el concreto pasa a bitmap y a una capa fija (rendimiento)

Tras publicar la enmienda 7, el autor notó tirones en móvil y en escritorio, cuando antes el movimiento era fluido.

- **Causa:** los dos SVG del concreto llevaban filtros pesados: ruido de 5 octavas, `feDiffuseLighting`, `feDisplacementMap` y `feGaussianBlur` de 14 px. Estaban como fondo del `body`, que mide toda la página. Cada trozo de pantalla nuevo durante el scroll obligaba a recalcular esos filtros.
- **Ahora:**
  - El generador (`scripts/textures/concreteTexture.js`) calcula los píxeles en Node: ruido Perlin periódico, iluminación por normales, umbrales para el árido y la arena, y polígonos antialiasados para poros, fisuras y chorreados.
  - `npm run textures` guarda dos **WebP**, codificados con Pillow (`encode_webp.py`). Regenerarlos requiere Python con Pillow; compilar el sitio no.
  - `concrete.webp` (micro, 1024 px mostrado a 512 px CSS) va **opaco** sobre `--pop-night-900`: el ruido opaco pesa 3-4 veces menos que en el canal alfa. ~54 KB.
  - `concrete-macro.webp` (1440 px) son grises con alfa. ~140 KB.
  - El degradado diagonal pasa a ser un velo translúcido encima (`--board-gradient`).
- **Capa fija:** el tablero se pinta en `body::before`, `position: fixed`, de 100lvh de alto y con `will-change: transform`. El navegador lo decodifica y pinta una vez; el scroll solo lo desplaza en la GPU. Usar `lvh` evita repintar cuando aparece o desaparece la barra del navegador en móvil. El concreto queda quieto como un muro y la página se desliza por encima.
- Se eliminan `concrete.svg` y `concrete-macro.svg`.
- Otros costes continuos que se corrigen a la vez (ya existían antes):
  - el giro del halo y del anillo del `DevTag` del header pasa a `steps(120)`: anima una propiedad registrada, que repinta en el hilo principal, y así son unos 8-10 repintados por segundo en vez de 60;
  - el latido del punto "disponible" del footer pasa de `box-shadow` animado a `transform` + `opacity`;
  - las capturas de proyectos del `CardSwap` se cargan con `loading="lazy"` y `decoding="async"`.
