# design.md — Dirección de arte y experiencia

> Proyecto: Portfolio Hansel Hernandez (gishikoDev) · Turma 55 Front-End · 2026
> Estado: v0.2 (dirección pop-art monocromo, [ADR-0004](./adr/0004-popart-monocromo-bungee.md)) · Responsables gishikoMichi: `ux-ui-product-design`, `design-systems-visual-language`, `creative-web`
> Documentos relacionados: [design_system.md](./design_system.md) · [architecture.md](./architecture.md) · [requirements.md](./requirements.md) · [content.md](./content.md) · Muestra visual: [specimens/tipografia-popart.html](./specimens/tipografia-popart.html)

## 1. Visión

Un portfolio que se lee como una **serie de viñetas de cómic pop-art impresas en papel y tinta**, con la energía callejera de **Jet Set Radio** (letras corpóreas inclinadas, stickers, cintas en movimiento) y el lenguaje gráfico del **pop-art** (puntos Ben-Day, tramas de líneas halftone, pinceladas gruesas). Los fondos son **monocromáticos** (papel o tinta, alternando por sección) y **un solo color de acento**, el rojo pop, aparece donde hay intención: pinceladas, botones, etiquetas y el volumen de las letras.

**Lo que el visitante debe sentir en 5 segundos:** energía, carácter gráfico, oficio. Es un desarrollador que además diseña, y se nota.

**Lo que no debe pasar:** que el estilo esconda el contenido. Un reclutador tiene que encontrar proyectos, stack y contacto en < 10 s y sin depender de animaciones.

> ⚠️ **Propiedad intelectual.** Jet Set Radio es una marca de SEGA. Tomamos solo **inspiración estilística**; **no** usamos logos, personajes, tipografías propietarias, sprites, capturas ni música del juego. Ver [ADR-0003](./adr/0003-jsr-style-ip.md).

## 2. Principios de diseño

1. **Contenido primero, tinta después.** La jerarquía y la legibilidad mandan; los efectos se aplican sobre una base semántica sólida.
2. **Monocromo + 1 acento.** Fondos papel o tinta. El rojo es escaso a propósito: si todo es rojo, nada destaca.
3. **Cuadrado y en punta.** Esquinas rectas, cortes diagonales, letras cuadradas con peso. Nada redondeado.
4. **Volumen tipográfico.** Los titulares son objetos: relleno, contorno, extrusión roja, sombra dura y puntillismo.
5. **Trama como textura.** Puntos Ben-Day y líneas halftone en el color de tinta del tono, desvaneciéndose desde una esquina. Máximo 2 tramas + 1 pincelada por viewport.
6. **Inclinación con intención.** Rotaciones de −3° a +3° en títulos, stickers y botones; los párrafos siempre rectos.
7. **Movimiento opcional.** Toda animación tiene versión reducida; nada esencial depende del movimiento.
8. **Universal.** 4 idiomas, teclado completo, AA de contraste, de 320 px a ultrawide.

## 3. Moodboard (descripción)

| Recurso                        | Descripción                                                                                                         | Uso                                               |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| **Letras corpóreas cuadradas** | Bungee en mayúsculas, contorno de tinta, extrusión roja en diagonal, sombra dura y mitad inferior rellena de puntos | H1, títulos de sección, números grandes           |
| **Puntos Ben-Day**             | Trama de puntos regulares (puntillismo pop) en tinta o papel                                                        | Esquinas de sección, foto, interior de las letras |
| **Líneas halftone**            | Trama de líneas diagonales gruesas (7 px cada 20 px)                                                                | Esquinas opuestas a los puntos, fondos de tarjeta |
| **Pinceladas**                 | Trazo rojo grueso con borde de brocha seca (SVG + turbulencia)                                                      | Detrás del nombre, subrayados, énfasis            |
| **Stickers**                   | Recortes con borde papel grueso, contorno de tinta, sombra dura, rotación                                           | Foto, etiquetas, firma                            |
| **Foto pop**                   | Retrato en B/N de alto contraste con trama Ben-Day roja                                                             | Hero, Sobre mí                                    |
| **Cinta**                      | Banda de tinta con franjas papel/tinta y texto Bungee en marquee                                                    | Pie del Hero, separadores                         |
| **Iconografía**                | SVG propios de trazo grueso y esquinas rectas: estrella, flecha, rayo                                               | Decoración, timeline                              |
| **Paleta**                     | Papel `#FFFDF5`, tinta `#0A0A0A`, rojo pop `#E3120B`                                                                | Ver design_system.md §2                           |

## 4. Arquitectura de información — bento de cómic (ADR-0005)

Página única con anclas. La página es un **tablero de tinta**; cada sección es un rectángulo de viñetas (papel, tinta o roja) separadas por canales de tinta de 12 px. El orden se mantiene respecto al legacy y es a la vez el orden visual y el de lectura:

```
┌──────────────── HERO 8×2 (papel) ───────────┬─ FOTO 4×2 (roja) ─┐
│ saludo · NOMBRE corpóreo · tagline · CTAs   │ sticker + cambiar │
├──── SOBRE 5 (tinta) ───┬── HABILIDADES 7 (papel) ───────────────┤
│ bio · goteo rojo       │ Mobile 4 (tinta) · Web 3 (roja)        │
│                        │ UX/UI 7 (papel)                        │
├──── PROYECTO DESTACADO 7×2 (papel) ──┬── Concierge 5 (tinta) ───┤
│ Dovela · capturas · destaques        ├── CheckFlow 5 (papel) ───┤
├── Fogo & Fritas 4 ─┬── Ponto 4 ───────┴──┬── Recompensas 4 ──────┤
├──── FORMACIÓN 8 (papel) ─────────────┴──┬── CONTACTO 4 (roja) ──┤
│ línea de tiempo de 7 hitos              │ 5 canales · splat     │
└─────────────────────────────────────────┴───────────────────────┘
                    cinta caution · footer
```

| #   | Ancla          | Viñetas                        | Contenido                                               | Objetivo                  |
| --- | -------------- | ------------------------------ | ------------------------------------------------------- | ------------------------- |
| 0   | `#top`         | Hero 8×2 papel + foto 4×2 roja | Saludo, nombre corpóreo, tagline, 2 CTAs, foto + cambio | Identidad + acción en 5 s |
| 1   | `#sobre`       | 5 col tinta                    | Bio (2 párrafos)                                        | Personalidad              |
| 2   | `#habilidades` | 7 col: título + 3 grupos       | Mobile (tinta), Web (roja), UX/UI (papel)               | Escaneo de stack          |
| 3   | `#projetos`    | destacado 7×2 + 2 de 5×1 + 3×4 | 6 proyectos con capturas, stack, métricas y enlaces     | Prueba de oficio          |
| 4   | `#formacao`    | 6–7 col papel                  | Línea de tiempo de 7 hitos                              | Trayectoria               |
| 5   | `#contato`     | 5–6 col roja                   | 5 canales: teléfono, email, LinkedIn, GitHub, Behance   | Conversión                |
| —   | footer         | fuera del tablero              | Cinta caution, © + "O futuro se programa hoje."         | Cierre                    |

**Navegación:** cabecera fija de tinta con borde rojo de 5 px: firma "GISHIKO**DEV**" en Bungee, enlaces a las 5 secciones y botón de idioma: globo + código del idioma activo (p. ej. "ES"), visible en todos los tamaños. Abre una tarjeta de cristal de tinta (mismo cristal y filete de cuatro colores que el header) con el selector PT · EN · ES · FR; se cierra con Esc, al pulsar fuera o al elegir. El sitio arranca en el idioma del navegador (es-AR → ES; no soportado → PT) y solo recuerda el idioma si el visitante lo elige. El enlace de la sección visible mantiene la pincelada naranja (`aria-current="location"`). Por debajo de 1024 px la fila queda en firma + botón "Menu" (solo ícono < 600 px) y los enlaces, en Bungee grande, y el selector de idioma pasan a un panel de tinta que baja bajo la cabecera con fondo oscurecido; se cierra con Esc, con el fondo o al elegir un enlace.

## 5. Diseño por viñeta

### 5.0 Header

- Tinta, 64 px (56 px en móvil), borde inferior rojo de 5 px.
- Enlaces en Bricolage Grotesque 800 en mayúsculas; hover/foco = pincelada roja que crece bajo el texto.
- Idiomas: botones cuadrados con borde papel; el activo en rojo, rotado −3°.

### 5.1 Hero — papel 8×2 + foto roja 4×2

- Puntos Ben-Day arriba a la derecha y líneas halftone abajo a la izquierda; **splat rojo** en la esquina inferior derecha.
- Saludo en Bungee sobre franja de tinta (−4°); **nombre** en `GraffitiTitle` XL con pincelada roja detrás; tagline en caja de papel con sombra roja; CTAs **Ver projetos** (rojo) y **Entrar em contato** (tinta).
- Viñeta de la foto en rojo con trama de tinta: sticker B/N con trama roja, botón **Trocar foto** (rota 3 fotos) y aviso tipo etiqueta roja anunciado con `role="status"`; firma "gishikoDev".

### 5.2 Sobre mí — tinta, 5 col

- **Goteo rojo** colgando del borde superior; título L; 2 párrafos en 65ch con `<strong>` subrayado en rojo.

### 5.3 Habilidades — 7 col

- Viñeta de título (papel, líneas halftone) + 3 viñetas de grupo con `Tag` por tecnología: Mobile (tinta, 4 col), Web (roja, 3 col), UX/UI (papel, 7 col).

### 5.4 Proyectos — destacado 7×2 + dos de 5×1 + tres de 4×1

- El destacado lleva el título de la sección, **goteo y splat de tinta**, etiqueta roja "tipo · Destaque", título en Bungee M, descripción, stack y métricas grandes en rojo.
- Los demás alternan tinta/papel con la misma estructura; los dos primeros (5 col) van junto al destacado y el resto en una fila de 4 col. En tablet van de dos en dos; si sobra uno, ocupa la fila entera.
- Capturas: una pila `CardSwap` (16:10, tema papel/tinta según la viñeta) por proyecto con capturas, bajo el título. Cada pila tiene su propio compás de autoplay para que no cambien todas a la vez.
- El destacado añade "Destaques": 6 mini-viñetas (2 columnas desde 34 rem de ancho de viñeta) con funcionalidades clave, para equilibrar su altura con las dos viñetas de la derecha. Solo en escritorio (≥ 1024 px); en móvil y tablet se oculta y la viñeta conserva su tamaño.
- Enlaces: botón principal (demo o el primero que exista) + botones fantasma (GitHub, Behance), todos con ícono externo y nombre accesible "Enlace — Proyecto (abre en nueva pestaña)".

### 5.5 Formación — papel, 8 col

- Línea de tiempo compacta en columnas automáticas (≥ 13rem): año en Bungee rojo, título y centro, con filete de tinta a la izquierda. Siempre visible (sin acordeón).

### 5.6 Contacto — roja, 4 col

- Título "Vamos conversar?" con extrusión de tinta, intro y 5 enlaces-sticker de papel (label + valor); **splat de tinta** arriba a la derecha. Los externos abren en pestaña nueva y lo anuncian a lectores de pantalla.

### 5.7 Footer — tinta

- Cinta caution con el stack en marquee (decorativa) + © y la cita.

## 6. Estados e interacción

| Elemento   | Default                                          | Hover / Focus                                          | Active                  | Disabled / reducido      |
| ---------- | ------------------------------------------------ | ------------------------------------------------------ | ----------------------- | ------------------------ |
| Viñeta     | rotación ±1°                                     | rotación 0, sube 4 px, sombra roja 8 px; goteo +25 %   | —                       | sin transform            |
| Botón      | relleno plano, sombra dura 5 px, esquina cortada | sube 2 px, sombra 7 px; foco = anillo rojo 3 px + halo | baja 3 px, sombra 1 px  | opacidad 0.5, sin sombra |
| Enlace nav | texto papel                                      | pincelada naranja bajo el texto                        | pincelada fija (actual) | —                        |
| Contacto   | sticker papel                                    | rotación −1°, se desplaza −2 px; foco tinta            | —                       | estático                 |

Foco **siempre visible** (`:focus-visible`); sobre la viñeta roja el anillo pasa a tinta o papel. Áreas táctiles ≥ 44×44 px.

**Entrada:** cuando una sección entra en el viewport, sus viñetas se "pegan" en cascada (70 ms entre una y otra, escala 0.92 → 1 con rebote); después caen los goteos (+300 ms) y los splats (+400 ms). Con `prefers-reduced-motion` todo aparece estático.

## 7. Responsive

| Contexto           | Ancho     | Ajustes                                                                      |
| ------------------ | --------- | ---------------------------------------------------------------------------- |
| Compacto           | 320–599   | 1 columna, viñetas sin inclinación, orden del DOM                            |
| Medio              | 600–1023  | 2 columnas: viñetas a ancho completo salvo grupos Mobile/Web y proyectos 2–3 |
| Expandido          | 1024–1439 | Tablero de 12 columnas (composición de §4)                                   |
| Amplio / ultrawide | ≥ 1440    | Tablero máx. 1200 px centrado sobre tinta                                    |

Tipografía fluida con `clamp()`; sin scroll horizontal (`overflow-x: clip` en `body` y `overflow: hidden` en cada viñeta).

## 8. Idiomas

PT-BR (por defecto), EN, ES, FR. Bungee es ancha: los titulares deben resistir textos FR/ES 20–30 % más largos. `GraffitiTitle` permite salto de línea y escala con `clamp`.

## 9. Fuera de alcance (v1)

Sonido, modo claro/oscuro conmutables (el diseño ya alterna papel y tinta por sección; se respeta `forced-colors`), blog, CMS, backend.

## Cristal de tinta: cabecera y botón "volver arriba" en todos los tamaños

- **Cabecera:** translúcida (`--glass-ink`, tinta al 65 %) con `backdrop-filter: blur(14px) saturate(140%)`. Sin soporte de `backdrop-filter`, vuelve a tinta opaca.
- **Botón "volver arriba"** (`BackToTop`):
  - flotante abajo a la derecha (respeta `safe-area`), de 48 × 48 px, con el mismo cristal y solo la flecha;
  - nombre accesible `a11y.backToTop`;
  - aparece tras bajar una pantalla; oculto, no recibe foco y lleva `aria-hidden`;
  - al pulsarlo sube (suave, o instantáneo con reduced-motion) y lleva el foco a `#conteudo`;
  - también en escritorio (≥ 1024 px): 56 × 56 px y más separado del borde.

## Cierre del tablero: Formação y Contato (2026-11-25)

- **Formação** ocupa toda una fila (12 columnas): la línea de tiempo de 11 hitos se reparte en más columnas.
- **Contato** es el cierre a todo el ancho y la segunda viñeta con más peso después del Hero, porque es la llamada a la acción principal:
  - **CTA** (7 col, 8 desde 1280 px): viñeta **roja** (color de acción), título "Vamos conversar?" en tamaño XL, frase grande en tinta y dos botones grandes: _Escreva para mim_ (`mailto:`, botón de tinta) y _Ver meus projetos no GitHub_ (botón de papel, pestaña nueva).
  - **Canais** (5 col, 4 desde 1280 px): viñeta de tinta con los 5 canales y sus íconos.

## Sobre y Habilidades a fila completa (2026-11-25)

- **Sobre**: 12 columnas; bio a la izquierda e idiomas a la derecha (con filete) desde 1024 px.
- **Habilidades**: 12 columnas en dos filas, título (4) | Mobile (8) y Web (4) | UX/UI (4) | Ferramentas (4). En tablet, Mobile y Ferramentas ocupan el ancho completo. Damero: papel/tinta · papel/tinta/papel.
- Reparto de color tras el cambio: rojo 3 · lima 3 · naranja 4 · púrpura 4 (Ferramentas pasa a papel púrpura, UX/UI a tinta naranja, canales de Contato a lima).

## Frase de cierre pintada con spray (2026-11-25)

`components/ui/SprayQuote` en el pie. La primera vez que la frase entra en el viewport, una lata verde (lima, con el monograma `</gM_>` de gishikoMichi en la etiqueta) la pinta de izquierda a derecha en 3,6 s (`--motion-draw`). El trazo es orgánico: arranque lento, aceleración, una pausa breve a mitad de frase y frenada final, cada tramo con `--ease-spray` (ease-in-out). La mano se balancea (5 vaivenes) en un grupo aparte. Luego la lata se desvanece y el texto queda pintado: bordes rugosos (`feTurbulence` + `feDisplacementMap`) y niebla de pintura.

- **Hover/foco:** glow suave (copia desenfocada que solo cambia de opacidad).
- **Pulsar:** alterna lima → rojo → naranja → púrpura neón (sobre tinta).
- Es un `<button>` con nombre "frase (cambiar color)". Con `prefers-reduced-motion` aparece ya pintada y sin lata. Solo se animan `transform` y `opacity`.
