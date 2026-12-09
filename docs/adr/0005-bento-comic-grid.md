# ADR-0005 — Layout en bento de cómic con splats y goteos

- **Estado:** Aceptado · 2026-11-25 · Sustituye la composición en franjas horizontales de la v0.2 (secciones a ancho completo alternando papel/tinta)
- **Contexto:** El autor propuso cambiar las secciones planas por un grid/bento animado con manchas de graffiti y pintura goteando. Se publicó una maqueta con el contenido real (`docs/specimens/bento-popart.html`) y el autor eligió **bento en toda la página**.

## Decisión

1. **Tablero de tinta** de 12 columnas (≥ 1024 px), 2 (600–1023 px) y 1 (< 600 px). Los canales de 14–20 px (`--bento-gap`, enmienda 2026-11-27; antes 12 px) entre viñetas son el fondo de tinta, como el gutter de una página de cómic.
2. **Cada sección es un `<section>` del tablero** con `grid-template-columns: subgrid` (fallback: mismo número de columnas). Se mantienen las anclas (`#sobre`, `#projetos`…), el orden de lectura = orden visual y un heading que nombra cada sección.
3. **Viñetas (`BentoCell`)** en papel, tinta (con filete papel de 3 px) o rojo; inclinación ±1° que se endereza con hover/foco; entrada en cascada de 70 ms al entrar la sección en el viewport.
4. **Composición de escritorio:** Hero 8×2 + foto 4×2 · Sobre 5 + Habilidades 7 (título + 3 grupos) · Proyecto destacado 7×2 + otros dos 5×1 · Formación + Contacto (la viñeta roja): 6 + 6 entre 1024 y 1279 px y 7 + 5 desde 1280 px (`spanXl`), para que el título de Contacto no quede apretado.
5. **FX nuevos:** `Splat` (3 manchas) y `Drip` (2 goteos). Formas SVG estáticas generadas una vez con semillas fijas (sin filtros en tiempo de ejecución); se animan solo con `scale`. Máximo **1 splat y 1 goteo por viñeta**, 3 splats y 2 goteos en total.
6. Al estar todo el contenido en viñetas, el contenido de F2 y F3 se construye dentro de este cambio (Sobre, Habilidades, Proyectos, Formación, Contacto, Footer).

## Consecuencias

- ✅ Lectura de un vistazo: identidad, stack, proyectos y contacto en ~2 pantallas de escritorio.
- ✅ Más rítmico y "street": viñetas inclinadas y pintura sobre los bordes refuerzan la dirección pop-art.
- ✅ Sin JS de layout: solo CSS Grid + un `IntersectionObserver` por sección.
- ⚠️ La formación pasa de acordeón a línea de tiempo compacta (siempre visible); se descarta el acordeón.
- ⚠️ Los splats se recortan en el borde de su viñeta (`overflow: hidden`) para no tapar texto vecino.
- ⚠️ Requiere verificación visual en 375/768/1280 (pendiente; ver roadmap).

## Enmienda 1 · 2026-11-25 — cada viñeta es una ventana a una escena (parallax)

A petición del autor, el fondo de cada viñeta se organiza en **planos de profundidad** (`ParallaxLayer`) que se desplazan respecto al marco:

| Plano        | Profundidad | Contenido                     | Movimiento                                        |
| ------------ | ----------- | ----------------------------- | ------------------------------------------------- |
| Superficie   | —           | grano de impresión, contenido | fijo (es el "cristal" de la viñeta)               |
| Fondo        | 0.5 – 1     | tramas Ben-Day / halftone     | con retraso respecto al scroll; contra el puntero |
| Primer plano | −0.4        | splats                        | en sentido contrario                              |
| Borde        | —           | goteos                        | fijo (cuelgan del borde)                          |

- **Scroll:** animación CSS ligada al scroll (`animation-timeline: view()`), ±`--parallax-scroll` (40 px) × profundidad, sin JS ni listeners de scroll; desplazamiento 0 con la viñeta centrada. Mejora progresiva: Chromium y Safari 26+; en Firefox queda estático.
- **Puntero:** con ratón/trackpad, la viñeta escribe `--px`/`--py` (−1…1) con `requestAnimationFrame`, sin re-renders; los planos se mueven ±`--parallax-pointer` (12 px) × profundidad.
- Solo se anima `translate`/`transform`. Desactivado con `prefers-reduced-motion` y en pantallas táctiles (el puntero).
- Las 6 viñetas que no tenían fondo reciben una trama sutil (skills, CheckFlow, Formación y Contacto) para que todas tengan escena; se mantiene el máximo de 2 tramas por viñeta.

## Enmienda 2 · 2026-11-25 — parallax por inclinación en móvil (hotfix)

En móvil no hay puntero, así que la escena solo se movía con el scroll. Se añade el **sensor de orientación** (`DeviceOrientationEvent`), **exclusivamente en móvil** (`(hover: none) and (pointer: coarse)` y sin `prefers-reduced-motion`):

- `src/lib/deviceTilt.js`: un único listener para toda la página escribe `--gx`/`--gy` (−1…1) en `<html>` con `requestAnimationFrame`. 18° de inclinación = desplazamiento máximo (`--parallax-tilt`, 18 px × profundidad). El "cero" se recalibra poco a poco a la postura en que se sostiene el teléfono; tiene en cuenta vertical/apaisado.
- `ParallaxLayer` suma la inclinación al puntero; en táctil la transición se acorta a `--motion-fast`.
- **iOS 13+** exige permiso desde un gesto: si en 1 s no llegan lecturas y existe `requestPermission`, aparece en la viñeta de la foto el botón **"Ativar efeito 3D"** (`MotionPermission`). Android no muestra nada.
- Requiere **HTTPS**: por `http://` (p. ej. `npm run dev -- --host` en la red local) los navegadores no envían lecturas.
- Se mantienen el resto de limitaciones de la enmienda 1 (Firefox sin parallax de scroll).

## Enmienda 3 · 2026-12-06 — sin parallax de scroll ni de inclinación; entradas ligadas al scroll

A petición del autor, tras ver en Chrome Android que las viñetas "Control horario con biometría facial" y "Recompensas educativas" temblaban y dejaban ver la de debajo, con scroll y con la página quieta. Sustituye a las partes de scroll y de inclinación de las enmiendas 1 y 2:

- **Fuera el parallax de scroll:** las decoraciones (`ParallaxLayer`, splats y goteos) tenían su propia línea de tiempo `view()` en rango `cover`, que seguía avanzando mientras su viñeta estaba pegada en el mazo móvil (sticky). El Hero ya evitaba `view()` por ese motivo.
- **Fuera el parallax por inclinación:** se eliminan `src/lib/deviceTilt.js`, `useDeviceTilt`, `MotionPermission` (y su texto i18n `motion.enable`) y los tokens `--parallax-scroll` y `--parallax-tilt`. El sensor escribía `--gx`/`--gy` en `<html>` en cada fotograma, también con el móvil quieto.
- **Entradas ligadas al scroll, en móvil y escritorio:** cada viñeta declara `view-timeline: --cell`; sus planos entran con ella (`layer-in`: opacidad 0 → 1, `scale` 0.85 → 1, `entry 0–80 %`) y los splats y goteos crecen en `entry 0–100 %` de esa misma línea de tiempo. Todo termina antes de que la carta se pegue: con la carta quieta no se mueve nada.
- **Se mantiene el puntero** (escritorio, `--px`/`--py`, ±`--parallax-pointer` × profundidad). El nombre `ParallaxLayer` se conserva: sigue siendo un plano de profundidad para el ratón.

## Enmienda 4 · 2026-12-09 — bandas: un bento por sección

A petición del autor, para dar aire entre secciones sin perder el bento.

- **Antes:** un solo tablero de 12 columnas (`<main class="container">`). Cada sección era un `subgrid` separado de la siguiente solo por `--bento-gap` (14–20 px). Se leía como una pared continua.
- **Ahora:** `BentoBoard` es una columna de **bandas** a todo el ancho separadas por `--section-space` (48 → 128 px). Cada `BentoSection` tiene **su propio grid** (12/2/1 columnas) sin `subgrid`, y un relleno lateral `--page-inline` que da el mismo ancho útil que el contenedor. No hay envoltorio extra: las viñetas siguen siendo hijas directas de la sección, así que el mazo móvil (`useCardStack`, sticky) no cambia.
- **Escritorio (≥ 64em):** la banda se lee como una losa de concreto. Lleva `--band-pad-block` arriba y abajo, superficie `--band-surface` (apenas más clara que el tablero) y juntas de dilatación arriba y abajo: una línea de sombra y un filo de luz, con `--band-joint-dark` y `--band-joint-light`. Las tres son tokens; con `transparent` se quitan.
- `BentoSection` pierde `span`/`spanXl`: ninguna sección los usaba. Las viñetas conservan `span`, `spanXl`, `rows` y `spanMd`.
- Scroll vertical normal: no hay scroll horizontal ni secciones fijadas.
