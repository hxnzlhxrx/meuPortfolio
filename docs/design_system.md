# design_system.md — Sistema de diseño "Pop Kit"

> Fuente de verdad del código: `src/styles/tokens.css`. Si este documento y el CSS difieren, **se corrige el documento o el CSS en el mismo cambio**.
> Responsable gishikoMichi: `design-systems-visual-language`. Skills: `design-systems`, `visual-design`, `motion-design`, `reduced-motion`, `accessibility`.
> Dirección vigente: [ADR-0004](./adr/0004-popart-monocromo-bungee.md) (letras cuadradas Bungee, formas) + [ADR-0006](./adr/0006-paleta-street-pop.md) (viñetas monocromas; rojo `#ff2d34`, lima, naranja `#ff7607` y púrpura `#7734c4` solo como acento, con degradado radial; tablero tinta violeta + concreto procedural en bitmap sobre una capa fija (enm. 7 y 8); glow púrpura). Muestra visual: `docs/specimens/tipografia-popart.html`.

## 1. Arquitectura de tokens

Tres niveles, todos como CSS custom properties:

1. **Primitivos** (`--pop-*`): valores crudos. No se usan directamente en componentes.
2. **Semánticos** (`--color-*`, `--font-*`, `--space-*`, `--shadow-*`, `--motion-*`): significado de uso.
3. **De tono** (`--surface`, `--fg`, `--fg-muted`, `--dot`): los define `[data-tone='paper'|'ink']` en `base.css`. Los componentes que deben funcionar en ambos fondos usan estos.
4. **De componente** (variables locales del CSS Module, p. ej. `--btn-bg`).

Nomenclatura `--{categoría}-{rol}-{variante}` en kebab-case. Sin valores mágicos en componentes.

## 2. Color

### 2.1 Principio: tres protagonistas (sustituido por ADR-0006)

> Desde ADR-0006 cada viñeta tiene fondo (`data-tone`) y protagonista (`data-pop` → `--pop`); el texto de abajo describe la regla anterior y queda como histórico.

Todos los **fondos son papel o tinta**. El color aparece **solo** en pinceladas, stickers, etiquetas, botones primarios, extrusiones y foco. Hay **un único acento** (rojo pop); para cambiarlo basta con editar `--pop-accent-500/700`.

### 2.2 Primitivos

| Token                                | Hex                               | Nombre                                       |
| ------------------------------------ | --------------------------------- | -------------------------------------------- |
| `--pop-paper-50`                     | `#FFFDF5`                         | Papel                                        |
| `--pop-paper-200`                    | `#E9E6DC`                         | Papel sombra                                 |
| `--pop-gray-400`                     | `#BDBAB0`                         | Gris claro (texto secundario sobre tinta)    |
| `--pop-gray-700`                     | `#4A4843`                         | Gris oscuro (texto secundario sobre papel)   |
| `--pop-ink-800`                      | `#1C1C1C`                         | Tinta elevada                                |
| `--pop-ink-950`                      | `#0A0A0A`                         | Tinta                                        |
| `--pop-accent-500`                   | `#E3120B`                         | Rojo pop (acento)                            |
| `--pop-accent-700`                   | `#9E0C07`                         | Rojo sombra                                  |
| `--pop-purple-500`                   | `#7734C4`                         | Púrpura rgb(119 52 196) (ADR-0006, enm. 6)   |
| `--pop-purple-450` / `-600`          | `#8240D0` / `#6A2BB3`             | Luz / subtono del degradado púrpura          |
| `--pop-purple-700`                   | `#4A1784`                         | Extrusión púrpura                            |
| `--pop-purple-200` / `-300` / `-400` | `#BB93F2` / `#A678EA` / `#9A5CE0` | Púrpura neón (sobre tinta)                   |
| `--pop-night-950` / `-900` / `-800`  | `#121017` / `#1D1826` / `#2A2136` | Tinta violeta del tablero (ADR-0006, enm. 7) |

### 2.3 Semánticos y tonos

| Token                                             | Valor                   | Uso                                   |
| ------------------------------------------------- | ----------------------- | ------------------------------------- |
| `--color-paper` / `--color-ink`                   | paper-50 / ink-950      | Superficies, contornos, sombras duras |
| `--color-paper-shade` / `--color-ink-raised`      | paper-200 / ink-800     | Variaciones de superficie             |
| `--color-muted-on-paper` / `--color-muted-on-ink` | gray-700 / gray-400     | Texto secundario                      |
| `--color-accent` / `--color-accent-shade`         | accent-500 / accent-700 | Color pop, extrusiones                |
| `--color-on-accent`                               | paper-50                | Texto sobre el acento                 |
| `--color-focus`                                   | accent-500              | Anillo de foco                        |
| `--color-purple` / `--color-on-purple`            | purple-500 / paper-50   | Púrpura sobre papel / texto sobre él  |
| `--color-purple-neon` / `--color-on-purple-neon`  | purple-300 / ink-950    | Púrpura sobre tinta / texto sobre él  |
| `--surface`, `--fg`, `--fg-muted`, `--dot`        | según `data-tone`       | Fondo, texto y trama del tono activo  |

Alternancia de tonos en la página: Hero **papel** → Sobre **tinta** → Habilidades **papel** → Proyectos **tinta** → Formación **papel** → Contacto **tinta**. Header y cinta siempre **tinta**.

### 2.4 Pares de contraste permitidos (WCAG 2.2 AA)

Verificados en `src/styles/contrast.test.js` (texto ≥ 4.5:1, UI ≥ 3:1).

| Primer plano             | Sobre                | Uso                                      |
| ------------------------ | -------------------- | ---------------------------------------- |
| tinta                    | papel, papel sombra  | texto                                    |
| papel                    | tinta, tinta elevada | texto                                    |
| gris oscuro / gris claro | papel / tinta        | texto secundario                         |
| papel                    | acento               | botones, etiquetas, idioma activo        |
| acento                   | papel, tinta         | UI: foco, pinceladas, subrayados (≥ 3:1) |
| púrpura 500              | papel                | texto, títulos, UI                       |
| papel / papel sombra     | púrpura 450–600      | texto y muted sobre viñetas/etiquetas    |
| púrpura neón 300         | tinta                | texto, títulos, pinceladas de la nav     |
| tinta                    | púrpura neón 200–400 | etiquetas y botones en viñetas de tinta  |

🚫 **Prohibido:** púrpura 500 sobre tinta (2.9:1: se usa el neón, automático con `data-pop="purple"` dentro de `data-tone="ink"`); texto de tinta sobre el rojo (≈ 4.1:1, no alcanza AA); texto rojo pequeño como único portador de información.

## 3. Tipografía

### 3.1 Familias (SIL OFL 1.1, auto-alojadas con `@fontsource`, solo subset `latin`)

| Token            | Familia                                                          | Rol                                               | Por qué                                                                                                                                                                                              |
| ---------------- | ---------------------------------------------------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--font-display` | **Bungee**                                                       | Titulares corpóreos, saludo, firma, idioma, cinta | Letra de rótulo urbano: cuadrada, geométrica, pesada y legible a tamaño medio                                                                                                                        |
| `--font-body`    | **Bricolage Grotesque** (variable, peso 200–800 + tamaño óptico) | Cuerpo, botones, nav, etiquetas                   | Grotesca estilizada con **ink traps**, que se marcan más en tamaño de texto (`font-optical-sizing: auto`); acompaña a Bungee con carácter propio sin competir. El 800 en mayúsculas sirve para la UI |

El subset `latin` cubre pt/es/fr (ã ç é è ê ñ œ « »). Importar los CSS completos de fontsource añade `@font-face` de otros alfabetos sin necesidad.

### 3.2 Escala (fluida, `clamp()` entre 360 px y 1440 px)

| Token               | Min → Max           | Familia | Uso                         |
| ------------------- | ------------------- | ------- | --------------------------- |
| `--text-display-xl` | 2.5rem → 6rem       | display | Nombre en Hero              |
| `--text-display-l`  | 2rem → 3.75rem      | display | H2 de sección               |
| `--text-display-m`  | 1.375rem → 2rem     | display | Título de tarjeta, métricas |
| `--text-display-s`  | 1.125rem → 1.375rem | display | Saludo, años, cinta, marca  |
| `--text-lg`         | 1.125rem → 1.25rem  | body    | Tagline, lead               |
| `--text-md`         | 1rem                | body    | Cuerpo                      |
| `--text-sm`         | 0.875rem            | body    | Nav, etiquetas, badges      |

Line-height: `--leading-tight: 0.95` (display), `--leading-snug: 1.2`, `--leading-body: 1.6`. Medida máx.: `--measure: 65ch`. La UI en Bricolage Grotesque 800 va en mayúsculas con `letter-spacing` 0.05–0.08em.

### 3.3 Letras corpóreas (componente `GraffitiTitle`)

Capas de atrás hacia delante:

1. **Extrusión**: `text-shadow` apilado en diagonal (+x, +y), N capas en `--title-extrude` (rojo por defecto). Desplazamiento por capa en `em` (0.0125em) para que escale con la fuente. N = 10 (xl), 7 (l), 5 (m), 3 (s). Calculado en `extrusion.js`.
2. **Contorno de extrusión**: 2 capas de tinta.
3. **Sombra pop**: 1 capa desplazada en `--title-drop` (= `--fg`: tinta sobre papel, papel sobre tinta).
4. **Contorno**: `-webkit-text-stroke` de tinta + `paint-order: stroke fill`.
5. **Relleno**: `--title-fill`.
6. **Puntillismo** (`dots`, activo por defecto): copia del texto (`::after`, `content: attr(data-text) / ''`) rellena de puntos Ben-Day con `background-clip: text`, recortada a la mitad inferior → sombreado tipo impresión pop.
7. **Inclinación**: `rotate(--title-tilt)` −3°…+3° y `skewX(-6deg)`.

| `fill`            | Relleno              | Extrusión   | Válido en      |
| ----------------- | -------------------- | ----------- | -------------- |
| `paper` (defecto) | papel                | rojo        | papel y tinta  |
| `accent`          | rojo                 | rojo sombra | papel y tinta  |
| `ink`             | tinta (puntos papel) | rojo        | **solo papel** |

Accesibilidad: el texto es real y se lee una vez; la copia del `::after` usa texto alternativo vacío. Con `forced-colors` se eliminan sombras, contorno, inclinación y puntos.

**Títulos que nunca se cortan dentro de una palabra (2026-11-25).** Cada `BentoCell` es un contenedor (`container-type: inline-size`) y cada tamaño de `GraffitiTitle` se acota a su viñeta: `min(token, N cqi)` con N = 100 / (ancho de la palabra más larga en em + 0.6). Anchos medidos con Bungee: xl "¿HABLAMOS?" 7.2 em → 12.5 cqi · l "HABILIDADES" 7.6 em → 12 cqi · m "MULTIPLATAFORMA" 10.7 em → 8.8 cqi · s "LANGUAGES" 6.4 em → 14 cqi; títulos de grupo de Habilidades (junto al sticker) 7.8 cqi. `overflow-wrap: break-word` solo actúa como último recurso. **Si se añade un título con una palabra más larga, hay que recalcular N.**

## 4. Espaciado, layout y forma

- **Espaciado** (base 4 px): `--space-1` 4 · `-2` 8 · `-3` 12 · `-4` 16 · `-5` 24 · `-6` 32 · `-7` 48 · `-8` 64 · `-9` 96 · `-10` 128.
- **Contenedor**: `--container-max: 1200px`, `--gutter: clamp(20px, 5vw, 44px)` (ampliado 2026-11-27 para que se perciba el fondo ShapeWaves). `--page-inline` = `max(gutter, sobrante del contenedor)`: margen lateral de las bandas y de las piezas fijas alineadas con el contenido.
- **Ritmo de página** (2026-12-09): `--section-space` (48 → 128 px) entre bandas; `--band-pad-block` (32 → 64 px) dentro de cada banda en escritorio; `--board-end-space` (hueco final para ver `</gishikoDev_>`).
- **Ritmo interno de las viñetas** (2026-12-09), única regla para los huecos de layout dentro de una celda y del footer:
  - `--gap-xs` (4 px): icono + texto, o etiqueta + valor de un mismo dato;
  - `--gap-s` (8 px): tags, chips, listas de enlaces y grupos en línea;
  - `--gap-m` (16 px): pila por defecto de una viñeta (título → texto → acciones), `.stack`;
  - `--gap-l` (24 px): entre bloques de una viñeta y en la pila de las viñetas de presentación (Hero, intro de Serviços, CTA de Contato).
  - El relleno interno de piezas (Tag, Button, Toast, pastillas de Process/Contact) y la sangría de las listas con filete (`--space-3`) se quedan en su componente con `--space-*`.
  - **Excepciones a propósito** (no siguen la regla): ContactFab (FAB) y BackToTop, DevTag, CardSwap (px a medida), CautionTape, rellenos con `--torn-strip` del Hero, `em` de GraffitiTitle, `.sr-only`, márgenes negativos del footer y de la cinta, menú móvil del header y `.belowDrip` (espacio para el goteo). En el footer, los huecos entre filas (`--space-7`) son de nivel de región.
- **Breakpoints** (media queries en `em`): 600 px (37.5em), 1024 px (64em), 1440 px (90em).
- **Forma**: viñetas y botones con esquinas **rectas** (`--radius-none`); la "punta" se consigue con cortes diagonales (`--cut: 12px`), nunca con radios. Única excepción (enmienda a ADR-0004): las piezas troqueladas sueltas (`Tag`, `Sticker`, `Toast`, enlaces de contacto y botón "Trocar foto") usan `--radius-sticker` (3 px), como un sticker real. Prohibidos los radios moderados (8–16 px) en viñetas o botones.
- **Contornos**: `--stroke-s` 2 · `--stroke-m` 3 · `--stroke-l` 5 px, siempre tinta (o papel en elementos sobre tinta).
- **Sombras duras** sin blur: `--shadow-hard-s/m/l` (3/6/10 px tinta) y `--shadow-pop-accent` (6 px rojo).
- **Bento de cómic en bandas** (ADR-0005, enm. 4): el tablero es una columna de bandas a todo el ancho separadas por `--section-space`. Cada sección es una banda con **su propio bento** de 12/2/1 columnas (≥ 64em / ≥ 37.5em / menos), canales `--bento-gap` (`clamp(14px, 1.6vw, 20px)`) y relleno de viñeta `--cell-pad`. En escritorio la banda es una losa (`--band-surface`) con juntas de dilatación (`--band-joint-dark` / `--band-joint-light`). Las viñetas declaran `span`/`rows` de escritorio y `spanMd` de tablet.
- **Tonos de viñeta**: `data-tone="paper" | "ink" | "accent"`. La de tinta lleva filete interior papel de 3 px; la roja usa texto papel y tramas de tinta. Sobre rojo la extrusión de `GraffitiTitle` pasa a tinta automáticamente. Máximo 2 viñetas rojas por pantalla.

## 5. Efectos (`src/styles/fx.css` + `components/fx/`)

| Recurso         | Implementación                                      | Notas                                                                                                                                                                                                                                                                                                                                            |
| --------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Puntos Ben-Day  | `.fx-benday` / `<Halftone variant="dots">`          | `radial-gradient`, tamaño `--benday-size` (16 px), color `--dot`; se desvanece desde una esquina con `mask-image`                                                                                                                                                                                                                                |
| Líneas halftone | `.fx-halftone-lines` / `<Halftone variant="lines">` | `repeating-linear-gradient` −35°, trazo `--halftone-line` 7 px cada `--halftone-gap` 20 px                                                                                                                                                                                                                                                       |
| Pincelada       | `<BrushStroke>`                                     | SVG con trazo de 64 unidades y filtro `feTurbulence` + `feDisplacementMap` (borde de brocha seca); se "pinta" al montar                                                                                                                                                                                                                          |
| Cinta           | `<CautionTape>`                                     | Banda de tinta con franjas papel/tinta, texto Bungee y estrellas rojas en marquee                                                                                                                                                                                                                                                                |
| Foto pop        | `Hero`                                              | Foto en B/N de alto contraste + trama Ben-Day roja en `multiply`                                                                                                                                                                                                                                                                                 |
| Corte en punta  | `.fx-cut` / cuña en `Button`                        | Esquina inferior derecha                                                                                                                                                                                                                                                                                                                         |
| Splat           | `<Splat shape color size rotate>`                   | Pintura líquida generada con semilla fija (`splatShape.js`, viewBox 240): charco de lóbulos suaves, regueros que se afilan desde el charco, 1–2 chorreones que caen siempre hacia abajo (no rotan), gotas en lágrima, rocío y brillo húmedo. Cada pieza es un `<path>` propio (evita huecos por sentido de giro). Entra con un rebote de impacto |
| Goteo           | `<Drip shape color>`                                | Pintura de spray goteando del borde superior (`dripShape.js`, viewBox 1000×120, `xMidYMin slice` para no deformar): franja casi plana, chorros gruesos de ancho casi constante, unión cóncava corta y punta redondeada (+15 % máx., nunca más ancha que el chorro); largo según la cantidad de pintura. Sin trazo de brillo                      |

| Grano de impresión | `.fx-grain` (lo aplica `BentoCell`) | `::before` con `--texture-grain` (SVG de ruido estático, semilla fija) en mosaico de `--grain-size`; la tinta usa `--texture-grain-ink` (motas claras, más finas y densas); opacidad `--grain-paper` 5 % · `--grain-ink` 7,5 % · `--grain-accent` 4 %; oculto en `forced-colors` |
| Papel rasgado | `<TornPaper edges seed>` | Máscara con borde irregular multiescala (`tear.js`), franja blanca de fibra de grosor variable (`--color-fiber`) y capilares SVG; el contenedor pone la sombra dura (`--torn-shadow`). Necesita `--torn-strip` de relleno en el lado rasgado |

| Planos de escena | `<ParallaxLayer depth>` en `decoration` de `BentoCell` | Planos de profundidad: tramas a 0.5–1 (fondo), splats a −0.4 (delante); goteos y grano fijos. Scroll: entran con su viñeta (`layer-in` en la línea de tiempo `--cell`, `entry 0–80 %`) y luego quietos; sin parallax de scroll. Puntero (escritorio): `--px`/`--py` de `usePointerParallax`, ±`--parallax-pointer` × depth. Sin parallax por inclinación del móvil. Ver ADR-0005 enmiendas 1 y 3 |

Regla de contraste con tramas: las tramas usan `--dot`, que es el mismo color que el texto de la viñeta. **Todo texto que vaya directo sobre la superficie** (sin fondo propio: párrafos, etiquetas de tipo, títulos de proyecto, etiquetas de métricas, línea de tiempo, frase de la CTA) lleva `text-shadow: var(--text-halo)` (halo de 2/6/12 px en `--surface`, redeclarado por `data-tone` en `base.css`). Las tramas se dimensionan en % de la viñeta: en viñetas a todo el ancho, ≤ 35 %.

Regla: **toda decoración de viñeta salvo goteos va dentro de un `ParallaxLayer`; máximo 2 tramas + 1 pincelada por viñeta; 1 splat y 1 goteo por viñeta; 3 splats y 2 goteos en toda la página; papel rasgado solo en 3–5 piezas sueltas** (hoy 4, todas en el Hero: saludo, tagline, foto y firma), nunca en viñetas enteras. Toda decoración lleva `aria-hidden="true"` y `pointer-events: none`.

## 6. Componentes (inventario)

| Componente                                | Ruta                          | Props principales                                                                                                  | Fase |
| ----------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------ | ---- |
| `GraffitiTitle`                           | `components/ui/GraffitiTitle` | `as`, `lines`, `size`, `fill` (paper/accent/ink), `tilt`, `dots`                                                   | F1   |
| `Button`                                  | `components/ui/Button`        | `variant` (primary = rojo · secondary = tinta · ghost = papel), `size`, `href`                                     | F1   |
| `Sticker`                                 | `components/ui/Sticker`       | `color` (paper/accent/ink), `tilt`, `pop`                                                                          | F1   |
| `Tag`                                     | `components/ui/Tag`           | `color` (paper/accent/ink), `tilt`                                                                                 | F1   |
| `BentoBoard`, `BentoSection`, `BentoCell` | `components/layout/Bento`     | sección: `id`, `labelledBy`, `span` · celda: `as`, `tone`, `span`, `rows`, `spanMd`, `tilt`, `index`, `decoration` | F2   |
| `Toast`                                   | `components/ui/Toast`         | `message`, `seq` (región `role="status"` siempre montada)                                                          | F2   |
| `Footer`                                  | `components/layout/Footer`    | —                                                                                                                  | F2   |
| `Header`, `LanguageSwitcher`, `SkipLink`  | `components/layout/`          | — (Header: nav activa + panel < 1024 px, F3)                                                                       | F1   |
| `Icon`                                    | `components/ui/Icon`          | `name` (mobile/web/ux/phone/email/linkedin/github/behance/menu/close/external/copy), `size`, `strokeWidth`         | F3   |
| `Halftone`                                | `components/fx/Halftone`      | `variant` (dots/lines), `corner`, `accent`, `size`                                                                 | F1   |
| `Splat`, `Drip`                           | `components/fx/`              | `shape`, `color` (accent/ink/paper); Splat: `size`, `rotate`, `style`                                              | F2   |
| `BrushStroke`                             | `components/fx/BrushStroke`   | `shape` (rise/wave/dip), `weight`, `animate`                                                                       | F1   |
| `CautionTape`                             | `components/fx/CautionTape`   | `items`, `tilt`                                                                                                    | F1   |

Reglas: CSS Module por componente, semántica nativa, sin `div` clicables, props documentadas con JSDoc.

## 7. Movimiento

| Token              | Valor                          | Uso                                                 |
| ------------------ | ------------------------------ | --------------------------------------------------- |
| `--motion-instant` | 80ms                           | Pulsación                                           |
| `--motion-fast`    | 160ms                          | Hover, foco                                         |
| `--motion-base`    | 280ms                          | Entradas                                            |
| `--motion-slow`    | 480ms                          | Hero, pincelada                                     |
| `--ease-out`       | `cubic-bezier(.2,.8,.2,1)`     | General                                             |
| `--ease-pop`       | `cubic-bezier(.34,1.56,.64,1)` | Stickers que "se pegan"                             |
| `--ease-snap`      | `steps(3, end)`                | Efecto de animación por fotogramas (con moderación) |

- Solo se animan `transform`, `opacity` y `clip-path` (revelado de pincelada).
- Entradas por scroll con `useInView`, una vez (fallback; ver abajo).
- **Animaciones ligadas al scroll (2026-12-05).** Solo CSS (`animation-timeline`), dentro de `@supports (animation-timeline: view())`; sin soporte (Firefox) la página queda como antes. Ninguna se reproduce sola: avanzan y retroceden con el scroll.
  - **Viñetas que entran como página de cómic** (`Bento.module.css`, `panel-in`): `opacity` + `transform` (subir `--scroll-enter-y`, girar −3°, escala 0.94 → reposo) en `view()`, rango `entry 0% entry 60%`. Sustituye a la cascada `bento-stick`, que sigue como fallback. Se anima `transform` y no `rotate`/`translate`/`scale` sueltos para que el hover siga funcionando.
  - **Móvil (< 600 px): mazo apilado** (sin animación: `position: sticky`; funciona también sin soporte de scroll-driven). Cada viñeta se pega bajo el header (`--stack-top`) y la siguiente sube por encima; las tapadas asoman `--stack-peek` cada una (`top = --stack-top + --stack-i × --stack-peek`) y una sombra hacia arriba (`--shadow-stack`) separa las cartas. Se apila al bajar y se desapila al subir. El mazo vive dentro de su sección (Hero 2, Habilidades 5, Projetos 4, Contato 2 cartas): extenderlo a toda la página exigiría quitar la caja de las secciones y rompería las anclas del menú y la sección activa. Una carta más alta que la pantalla se pega por su borde inferior (`top` negativo: `100svh − --cell-h − --stack-bottom-gap`) para no ocultar contenido. `--stack-i`, `--cell-h` y `--prev-h` los escribe `useCardStack` (desde `BentoSection`, con ResizeObserver); con `--prev-h` cada carta tiene un alto mínimo que tapa entera a la anterior (2026-12-06: una carta baja tras otra más alta que la pantalla dejaba ver el final de la anterior). Al entrar, la carta sube algo más pequeña e inclinada (`card-rise`, `view()`, `entry 0%–80%`).
  - **Barra de progreso de tinta** (`components/fx/ScrollProgress`): franja de tinta de `--scroll-progress-h` con trama de puntos y filete papel bajo el header. Se pinta con una `BrushStroke` roja con trama Ben-Day y una gota de spray (`--scroll-progress-tip`) en la punta, que entran con `translateX(−100% → 0)` en `scroll(root)`. Se desplaza en vez de estirarse (conserva la textura y no repinta el filtro SVG). Se mantiene con movimiento reducido: responde directamente al gesto del usuario. Oculta sin soporte, en `forced-colors` e impresión.
  - **Hero: el nombre se despide** (`Hero.module.css`, `hero-name-out`): en el primer tramo de scroll del documento (`scroll(root)`, `0 → --hero-name-range`) el bloque del nombre (pincelada + `GraffitiTitle`) se encoge a `--hero-name-scale` (0.55), gira −8°, sube `--space-6` y se atenúa a `--hero-name-fade` (opacidad 0.15). Línea de tiempo del documento y no `view()` porque en móvil la viñeta es sticky.
  - **Splats y goteos que crecen** (`Splat`/`Drip`): segunda animación sobre `transform` (la caída por tiempo y el hover siguen con `scale`) en la línea de tiempo de su viñeta (`view-timeline: --cell`). Splats `--fx-grow-from → --fx-grow-to`; goteos se alargan `scaleY(--fx-grow-from → --fx-drip-to)`; ambos en `entry 0–100 %`, para terminar antes de que la carta del mazo móvil se pegue (2026-12-06; antes `view()` propio en `cover`, que seguía avanzando con la carta pegada). Son los mismos FX: no cambian los límites de §5 (3 splats y 2 goteos por página). La pausa por `data-inview` solo afecta a la caída.
  - **Etiquetas-sticker** (`bento.module.css`, `.tags > li`, `sticker-slap`): cada etiqueta llega grande y girada, se aplasta contra la viñeta y queda pegada, una tras otra. Línea de tiempo con nombre en la lista (`view-timeline: --tags`); cada `<li>` usa el tramo `entry min(--n × --sticker-stagger, 100 % − --sticker-span)` de `--sticker-span`, con `--n` = orden en la lista (lo escriben About, Skills y Projects). Todas terminan como mucho en `entry 100 %`: con la lista entera a la vista las etiquetas siempre están pegadas, aunque la lista deje de moverse (carta sticky del mazo móvil, viñeta visible al cargar). Corregido 2026-12-05: el tramo `cover` anterior las dejaba a medias (atenuadas, ampliadas y recortadas por la viñeta). Se anima el `<li>` para conservar la inclinación del `Tag`.
  - Con `prefers-reduced-motion: reduce` no hay entradas ligadas al scroll ni mazo: queda la cascada (reducida a 0.01 ms) y la lista normal.
- **Pantalla de carga "water fill" (2026-12-16).** `src/boot/`: la silueta exacta del DevTag (las letras `</gishikoDev_>` en trazados, el anillo espectral en píldora y su halo) se llena de agua mientras carga la app.
  - **Primer pintado.** El plugin `inlinePreloader` (`scripts/preloader/`) la mete en `index.html` (HTML y `<style>` minificado), así que se pinta antes que el JavaScript. No usa tokens: llegan después con la app. Es la misma excepción de paleta que el DevTag (§9) sobre el tablero tinta violeta.
  - **Medidas.** Todo va en px del DevTag (caja del anillo, 143 × 33) escalados con `--u = min(3.8px, 84vw / ancho)`: unos 545 px de ancho en escritorio y el 84 % de la pantalla en móvil.
  - **Agua.** Dos olas a contracorriente (cian → azul → violeta, con la trasera en fucsia), cresta brillante y burbujas, recortadas por las letras. Se llena hasta el 85 % en 3.84 s y luego avanza despacio hasta el 94 %. Esa fase de llenado se ve siempre entera (2026-12-16: antes, con la app en caché, el agua apenas empezaba a subir). El 100 % llega en 0.7 s cuando termina esa fase y la app pintó con sus fuentes, con un tope de 2.5 s para la app (`finishPreloader`). Con la app ya lista, la pantalla dura ≈ 5.5 s en total, vuelo al header incluido.
  - **Salida.** Las letras pasan al blanco de la firma, salen las ondas del DevTag como una gota, el fondo se desvanece y el logo vuela hasta el DevTag del header, que reaparece justo al aterrizar.
  - **Animaciones.** Solo `transform` y `opacity`: el anillo y el halo giran el degradado cónico entero, sin propiedad registrada. Mientras carga, `html[data-boot]` pausa las animaciones de la app para que las entradas arranquen al levantarse el telón.
  - **Preferencias y fallos.** Con movimiento reducido el agua queda quieta a media altura y la salida es un fundido. `forced-colors` e impresión: oculta. Sin JavaScript (`<noscript>`) no se muestra. Si el script falla, se retira sola a los 10 s.
- **`prefers-reduced-motion: reduce`** → duraciones a `0.01ms` y marquee detenido (global en `base.css`). Si una interacción necesita la preferencia en JS (F4), se añade un hook `useReducedMotion()` basado en `matchMedia`.

**Fondo ShapeWaves (2026-11-27).** `components/fx/ShapeWaves`: canvas fijo detrás de todo (`z-index: -1`, `opacity: 0.18`, `aria-hidden`, sin eventos) con una rejilla de figuras que ondulan y dibujan `</gishikoDev_>` (antes `</>`, cambiado 2026-11-27). **Ajuste responsive**: siempre en **una sola línea**, nunca se corta. El tamaño de fuente se calcula midiendo el texto (`measureText`) para que ocupe como máximo 92 % del ancho y 70 % del alto de la ventana; en móvil el texto queda más pequeño en vez de partirse. Si las letras quedan con < 14 celdas de alto, la celda baja de 10 px hasta 5 px para que los trazos se lean; el texto no se desvanece en los bordes (solo las ondas). El motor admite `textLayouts` (varias distribuciones de líneas) pero la página no lo usa. responde al puntero con resplandor y ondas. **Excepción documentada** a "solo transform/opacity": se dibuja en canvas (no provoca layout ni repintado del DOM). Límites: ≤ 30 fps, DPR ≤ 1.5, pausa con la pestaña oculta, ~20 `fill()` por cuadro (figuras agrupadas por color/alfa). `prefers-reduced-motion`: un único cuadro estático, sin intro ni interacción. `forced-colors` e impresión: oculto. Al final del tablero, antes del footer, hay un hueco intencional (`--board-end-space`: `clamp(14rem, 50svh, 34rem)`, reducido 2026-11-27) para que el texto de fondo se vea entero.

## 8. Accesibilidad (contrato)

- WCAG 2.2 AA; pares de color de §2.4.
- Foco: `outline` rojo de 3 px + halo del color de la superficie (`--surface`); en el header, `outline` papel.
- Objetivos táctiles ≥ 44 px. Un solo `<h1>`. Skip link traducido. `lang` sincronizado.
- Decoración `aria-hidden`. `forced-colors`: sin sombras, contorno, puntos ni pinceladas.

## 9. Uso / no uso

**Excepción: DevTag (2026-12-05).** La firma del header es `components/ui/DevTag`, el mismo componente `</gishikoDev_>` de los otros proyectos del autor (DovelaPortal → DigitalConcierge), portado con sus valores originales: halo espectral (conic-gradient), `blur`, radios redondeados y animaciones propias (giro del halo, ondas, grosor del trazo). Es identidad compartida entre proyectos, por eso no usa los tokens del portafolio ni sigue las reglas de esta sección. Enlaza al Linktree en una pestaña nueva; para volver arriba está `BackToTop`. En esta versión va sin flecha de enlace externo y sin ©: solo `</gishikoDev_>`.

**FAB de contacto (2026-12-06).** `components/ui/ContactFab`: botón flotante MD3 Expressive que lleva a `#contato`, con el mismo cristal de tinta del nav, la tarjeta de idiomas y `BackToTop` (`--glass-ink`, `--glass-blur`, `--glass-edge`). Se descartaron un vidrio esmerilado sin borde ni filete y un vidrio "glossy" imitado: el primero, por contraste y por el coste del blur sobre el mazo móvil; el segundo, por verse retro. Sobredimensionado sin exagerar (2026-12-08, antes 64/80 px): `--fab-size` 72 px en móvil y 88 px en escritorio (entre el Medium de 80 y el Large de 96 de MD3), con `--fab-radius` 22/26 px, icono `--fab-icon` 32/36 px y etiqueta en `--text-md`/`--text-lg`. Icono `message` en lima y etiqueta `fab.contact` ("Fale comigo"). Comportamiento:

- Aparece al pasar el 60 % del hero.
- Se pliega a solo el icono al bajar y se despliega al subir (umbral de 8 px). Con hover o foco también se despliega.
- Se oculta con la sección de contacto o el footer en pantalla, y con el menú móvil abierto.
- `BackToTop` sube encima de él cuando está visible (`body:has(...)`).
- Llamada a la acción (2026-12-08): tras 9 s sin scroll (`NUDGE_IDLE_MS`) se despliega durante 2,4 s (`NUDGE_MS`) mientras el icono se sacude y el cristal late una vez (`--fab-nudge` 1100 ms, `--fab-nudge-scale` 1.08, filete lima). Como mucho 3 veces por carga (`MAX_NUDGES`), para que no se vuelva ruido ni choque con WCAG 2.2.2. No se lanza con la pestaña oculta, con hover/foco encima, con movimiento reducido ni después de que el usuario haya pasado el puntero, enfocado o pulsado el FAB; el scroll reinicia la espera y recoge una llamada en curso.

Movimiento: resorte elástico `--ease-spring` (`linear()` muestreado, amortiguación 0.42, ~23 % de sobrepaso, `--motion-spring` 700 ms; sin `linear()` usa `--ease-pop`). La forma del cristal (`::before`) es siempre cuadrado-redondeada (se descartó la gota orgánica en hover/pulsado): al pasar el puntero crece a `--fab-hover-scale` (1.05) con filete lima; al pulsar se hunde a `--fab-press-scale` (0.86) y redondea las esquinas a `--fab-press-radius` (radio + 10 px), con el icono encogido y girado y la etiqueta comprimida. Entrada del pulsado corta (`--fab-press-in` 200 ms, `--ease-out`); al soltar vuelve con un resorte más largo (`--fab-release` 900 ms) para que se lea el rebote. El componente mantiene `data-pressed` al menos 240 ms (`MIN_PRESS_MS`), así un toque rápido también enseña el hundimiento; con teclado, Enter. Sin bucle infinito de forma, para no repintar el blur en cada cuadro. Con movimiento reducido no hay escala, rebote ni cambio de forma.

✅ Fondos papel o tinta · Rojo solo en elementos con intención · Esquinas rectas y cortes en punta · Tramas Ben-Day/halftone en el tono de tinta · Contorno de tinta en todo lo interactivo.
🚫 Fondos de color · Más de un color de acento · Radios redondeados · Degradados suaves, glassmorphism, `blur` · Texto Bungee por debajo de 18 px · Emojis como íconos · Rotar párrafos.
