# requirements.md — Requisitos y criterios de aceptación

> Responsable gishikoMichi: `specification-sdd` · Validación: `qa-validation`.
> Prioridad: **M** = Must (v1) · **S** = Should · **C** = Could. Fase según [roadmap.md](./roadmap.md).

## 1. Objetivo del producto

Un portfolio personal que, en menos de 10 segundos, comunique **quién es Hansel, qué construye y cómo contactarlo**, con una identidad visual memorable inspirada en el arte callejero Y2K, disponible en 4 idiomas.

**Usuarios:** (1) reclutadores/tech leads que escanean rápido; (2) clientes potenciales de freelance; (3) evaluadores del curso Turma 55.

## 2. Requisitos funcionales

| ID    | Requisito                                                                                                  | Prio | Fase                       |
| ----- | ---------------------------------------------------------------------------------------------------------- | ---- | -------------------------- |
| RF-01 | Hero con nombre (h1), tagline, foto y CTAs "Ver projetos" y "Entrar em contato" que llevan a sus secciones | M    | F1                         |
| RF-02 | Cabecera fija con enlaces a Sobre, Habilidades, Projetos, Formação y Contato; indica la sección activa     | M    | F1 (enlaces) / F2 (activa) |
| RF-03 | Idioma inicial = el del navegador; botón globo + tarjeta con selector PT/EN/ES/FR; la elección persiste    | M    | F1                         |
| RF-04 | Sección Sobre mí con bio y carrusel de 3 fotos con botón y aviso (toast) accesible                         | M    | F3                         |
| RF-05 | Sección Habilidades con 3 grupos y sus tecnologías                                                         | M    | F2                         |
| RF-06 | Sección Proyectos con 6 proyectos: tipo, título, descripción, stack, 2 métricas y capturas (CardSwap)      | M    | F2                         |
| RF-07 | Sección Formación con 11 hitos en timeline, siempre visible (sin acordeón)                                 | M    | F3                         |
| RF-08 | Sección Contacto con teléfono (`tel:`), email (`mailto:`), LinkedIn, GitHub, Behance                       | M    | F3                         |
| RF-09 | Footer con copyright, firma y cita                                                                         | M    | F3                         |
| RF-10 | Skip link al contenido principal                                                                           | M    | F1                         |
| RF-11 | Menú en panel (< 1024 px) con la nav, foco atrapado y cierre con Esc; el idioma queda fuera, en el globo   | S    | F3                         |
| RF-12 | Botón "volver arriba"                                                                                      | C    | F4                         |
| RF-13 | Enlaces a demo / GitHub / Behance por proyecto (✅ Dovela, Concierge, CheckFlow, Fogo & Fritas + Figma)    | S    | F2 (si existen URLs)       |
| RF-14 | Descarga de CV en PDF por idioma                                                                           | C    | F4                         |

## 3. Requisitos no funcionales

| ID     | Categoría      | Requisito                                                                                   | Verificación                                               |
| ------ | -------------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| RNF-01 | Accesibilidad  | WCAG 2.2 AA: contraste, foco visible, teclado completo, nombres accesibles, `lang` correcto | `contrast.test.js`, tests RTL, revisión manual con teclado |
| RNF-02 | Movimiento     | Con `prefers-reduced-motion: reduce` no hay animaciones de desplazamiento ni bucles         | revisión manual + CSS global                               |
| RNF-03 | Responsive     | Sin scroll horizontal ni contenido cortado de 320 px a 2560 px                              | verificación visual serial (375/768/1280/1920)             |
| RNF-04 | Rendimiento    | Presupuestos de architecture.md §6 (JS ≤ 150 KB gz, LCP ≤ 2.5 s, CLS ≤ 0.1)                 | salida de `vite build`, Lighthouse en F5                   |
| RNF-05 | i18n           | 4 locales con paridad exacta de claves; sin texto visible hardcodeado en componentes        | `locales.test.js`, ESLint/revisión                         |
| RNF-06 | Compatibilidad | Últimas 2 versiones de Chrome, Edge, Firefox, Safari (desktop y móvil)                      | navegador en F5                                            |
| RNF-07 | SEO            | Título y descripción por idioma, OG/Twitter, JSON-LD `Person`, `robots.txt`, sitemap        | inspección de `dist/`                                      |
| RNF-08 | Mantenibilidad | Tokens únicos en `tokens.css`; componentes con CSS Module; ESLint sin errores               | `npm run lint`                                             |
| RNF-09 | Legal/IP       | Ningún asset de SEGA; procedencia de cada asset en assets.md                                | revisión de checklist (ADR-0003)                           |
| RNF-10 | Privacidad     | Sin cookies, trackers ni peticiones a terceros en carga inicial                             | inspección de red en F5                                    |

## 4. Criterios de aceptación — Fase 1 (fundación)

- **CA-1.1** `npm install && npm run build` termina sin errores con Node ≥ 20.19.
- **CA-1.2** `npm run lint` y `npm test` pasan.
- **CA-1.3** El Hero muestra un único `<h1>` cuyo nombre accesible es "Hansel Hernandez".
- **CA-1.4** Los CTAs del Hero son enlaces a `#projetos` y `#contato`.
- **CA-1.5** Al pulsar "EN" en el selector, el saludo cambia a "Hi, I'm", `document.documentElement.lang === 'en'` y el botón activo tiene `aria-pressed="true"`.
- **CA-1.6** Las 4 locales tienen las mismas claves.
- **CA-1.7** Todos los pares de color permitidos en design_system.md §2.4 cumplen su umbral AA.
- **CA-1.8** Las capas decorativas (speed lines, cinta, halftone) tienen `aria-hidden="true"`.
- **CA-1.9** El primer elemento enfocable es el skip link y lleva a `#conteudo`.

## 4b. Criterios de aceptación — Fase 3 (navegación)

- **CA-3.1** El enlace de la sección que cruza el centro del viewport lleva `aria-current="location"`; solo uno a la vez y ninguno en el Hero.
- **CA-3.2** Con dos secciones lado a lado en la franja, gana la elegida en la nav (hash); si ninguna la cruza, se mantiene la anterior.
- **CA-3.3** < 1024 px, el botón "Menu" tiene `aria-expanded` y `aria-controls`; al abrir, el foco va al primer enlace y el documento no hace scroll.
- **CA-3.4** Con el panel abierto, Tab y Shift+Tab circulan entre el botón y el panel; Esc cierra y devuelve el foco al botón; elegir un enlace o pulsar el fondo cierra.
- **CA-3.5** Los canales de contacto y los grupos de habilidades llevan ícono propio con `aria-hidden`.

## 5. Supuestos y preguntas abiertas

- ~~Las métricas de Ponto y Recompensas (−40 %, 98 %, +70 %, 100 %) provienen del legacy; el autor debe confirmar que son reales y verificables~~ ✅ confirmadas por el autor como reales (2026-12-06).
- CheckFlow: "5★ Avaliação" sustituida por "2 temas (claro/oscuro)" (sin publicación en Play Store). Los 4 idiomas vienen de Behance; el repo solo tiene `values/strings.xml`: confirmar.
- ~~Fogo & Fritas: confirmar que el prototipo se hizo en Figma~~ ✅ confirmado: el autor envió el enlace al archivo de Figma (2026-12-02).
- URL final: https://hxnzlhxrx.github.io/meuPortfolio/ (GitHub Pages) — ✅ `og:url`, `canonical`, JSON-LD y sitemap. ✅ `og:image` (1200×630).
- Traducciones EN/ES/FR del contenido largo (bio, proyectos, formación) deben ser revisadas por el autor (hablante de los 4 idiomas).
