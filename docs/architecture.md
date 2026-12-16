# architecture.md — Arquitectura técnica

> Responsables gishikoMichi: `architecture`, `web-engineering`. Decisiones registradas en [adr/](./adr/).

## 1. Resumen

| Aspecto              | Decisión                                                                                               |
| -------------------- | ------------------------------------------------------------------------------------------------------ |
| Tipo                 | SPA estática de una sola página (anclas), sin backend                                                  |
| Runtime de build     | **Node.js ≥ 20.19** (probado con 24.x) — solo tooling                                                  |
| Bundler / dev server | **Vite 8** + `@vitejs/plugin-react` 6                                                                  |
| UI                   | **React 19** (componentes funcionales + hooks)                                                         |
| Lenguaje             | **JavaScript (ESM) + JSDoc** — migración a TS prevista y aislada ([ADR-0001](./adr/0001-stack.md))     |
| Estilos              | **CSS Modules** + tokens en CSS custom properties (`src/styles/tokens.css`)                            |
| i18n                 | **i18next + react-i18next + detector** — pt (por defecto), en, es, fr ([ADR-0002](./adr/0002-i18n.md)) |
| Fuentes              | `@fontsource/*` auto-alojadas (sin peticiones a Google → mejor privacidad/LGPD y rendimiento)          |
| Tests                | **Vitest** + Testing Library + jsdom                                                                   |
| Calidad              | ESLint 10 (flat config) + Prettier                                                                     |
| Deploy               | Estático: GitHub Pages / Vercel / Netlify (`dist/`)                                                    |

## 2. Estructura de carpetas

```
portfolio-hanzlhero/
├─ docs/                     # Especificación (este documento y hermanos)
├─ legacy/                   # Portfolio HTML/CSS/JS original — solo referencia, se elimina en F5
├─ public/                   # Copiado tal cual a dist/ (favicon, og-image, robots.txt)
├─ src/
│  ├─ main.jsx               # Entrada: estilos globales, fuentes, i18n, render, salida de la carga
│  ├─ boot/                  # Pantalla de carga "water fill" (fuera de React; ver design_system §7)
│  ├─ App.jsx                # Composición: SkipLink + Header + <main> secciones + Footer
│  ├─ styles/
│  │  ├─ tokens.css          # ÚNICA fuente de verdad de tokens
│  │  ├─ base.css            # reset, tipografía base, foco, reduced-motion, forced-colors
│  │  ├─ utilities.css       # .container, .sr-only, .stack, .cluster
│  │  ├─ fx.css              # halftone, speedlines, caution, sticker, diagonales
│  │  └─ contrast.test.js    # verificación programática de pares AA
│  ├─ i18n/
│  │  ├─ index.js            # init i18next, sincroniza <html lang>
│  │  └─ locales/{pt,en,es,fr}.json
│  ├─ data/                  # Contenido estructurado no traducible (stack, links, métricas)
│  │  ├─ projects.js · skills.js · education.js · contact.js
│  ├─ components/
│  │  ├─ ui/                 # Primitivas visuales: GraffitiTitle, Button, Sticker, Tag…
│  │  ├─ layout/             # Header, LanguageSwitcher, Bento (Board/Section/Cell), SkipLink, Footer
│  │  └─ fx/                 # Halftone, BrushStroke, CautionTape, Splat, Drip (decoración, aria-hidden)
│  ├─ sections/              # Hero, About, Skills, Projects, Education, Contact
│  ├─ hooks/                 # useInView, useActiveSection, usePointerParallax, useCardStack
│  ├─ assets/img/            # Imágenes procesadas por Vite (hash en nombre)
│  └─ test/setup.js          # jest-dom matchers
├─ index.html                # Shell HTML + metadatos SEO/OG
├─ vite.config.js            # plugins (react, inlinePreloader), alias @ → src, config de Vitest
├─ scripts/                  # Generadores: texturas del tablero, silueta del DevTag, plugin de la carga
├─ eslint.config.js · .prettierrc · .gitignore · package.json
└─ README.md
```

Convención por componente: `Componente/Componente.jsx` + `Componente.module.css` + `Componente.test.jsx` (cuando tenga lógica o a11y relevante). Se importa con ruta explícita y alias `@` (`@/components/ui/Button/Button.jsx`), sin barrels, para que el tree-shaking y la búsqueda sean triviales.

El layout es un bento de cómic (ADR-0005): `App` monta `BentoBoard` (`<main>`) y cada sección es un `BentoSection` con sus `BentoCell`. El orden del JSX es el orden visual y de lectura; `sections/bento.module.css` reúne las piezas compartidas.

## 3. Flujo de la aplicación

```
index.html ─► pantalla de carga (HTML + <style> que inyecta inlinePreloader; se pinta sin JS)
           ─► src/main.jsx
                ├─ import fuentes (@fontsource)  ─► CSS @font-face con font-display: swap
                ├─ import styles (tokens → base → utilities → fx)
                ├─ import './i18n'               ─► detecta idioma, setea <html lang>
                ├─ createRoot(#root).render(<StrictMode><App/></StrictMode>)
                └─ finishPreloader()             ─► llena el agua, vuela al DevTag y retira la carga
App
 ├─ <SkipLink/>
 ├─ <Header/>  ─ nav (anclas) + botón globo → tarjeta con <LanguageSwitcher/>
 ├─ <main id="conteudo">
 │    <Hero/> <About/> <Skills/> <Projects/> <Education/> <Contact/>
 └─ <Footer/>
```

- **Sin router**: es una sola página con anclas (`#sobre`, `#projetos`…). Los IDs se mantienen en portugués para no romper enlaces compartidos del legacy. Si en el futuro hay páginas de caso de estudio, se evaluará React Router (nuevo ADR).
- **Estado**: local con `useState`; el único estado global es el idioma, que ya gestiona i18next. No hay Redux/Zustand/Context propio.
- **Contenido**: textos traducibles en `locales/*.json`; datos invariantes (URLs, stack, valores de métricas) en `src/data/*.js`, referenciando claves i18n (`titleKey`, `descriptionKey`). Así añadir un proyecto = 1 objeto en `data/projects.js` + 4 entradas de traducción.

## 4. Internacionalización

- Idiomas: `pt` (fallback), `en`, `es`, `fr`. Recursos empaquetados (≈ pocos KB): no hay carga lazy por red.
- Detección: `querystring (?lng=)` → `localStorage (i18nextLng)` → `navigator` → `pt`. Se normalizan variantes (`pt-BR` → `pt`) con `load: 'languageOnly'`.
- Al cambiar idioma: `document.documentElement.lang` y `document.title` se actualizan (listener `languageChanged`).
- Cadenas con marcado (negritas de la bio) con `<Trans>` y componentes nombrados, nunca `dangerouslySetInnerHTML`.
- SEO multilingüe: v1 es una sola URL con `?lng=`; `hreflang` alternos se añaden en F5 si se publica con dominio propio.

## 5. Estilos

- Orden de carga global: `tokens.css` → `base.css` → `utilities.css` → `fx.css`.
- Componentes con **CSS Modules** (`*.module.css`): scoping automático, sin colisiones, cero runtime.
- Variantes por `data-*` attributes o clases del módulo; parámetros continuos (rotación, profundidad) por custom properties inline (`style={{'--tilt': '-2deg'}}`).
- Responsive _mobile-first_ con `min-width`; container queries para tarjetas cuando aporten.

## 6. Rendimiento (presupuestos)

| Métrica           | Presupuesto                                                                                |
| ----------------- | ------------------------------------------------------------------------------------------ |
| JS inicial (gzip) | ≤ 150 KB (React 19 + i18n ≈ 75 KB)                                                         |
| CSS (gzip)        | ≤ 30 KB                                                                                    |
| Fuentes           | 2 familias (Bungee; Bricolage Grotesque variable con eje `opsz`), solo subset latin, woff2 |
| Imágenes          | WebP/AVIF, foto de perfil ≤ 120 KB, `width/height` siempre, `loading="lazy"` excepto Hero  |
| LCP (4G móvil)    | ≤ 2.5 s                                                                                    |
| CLS               | ≤ 0.1                                                                                      |
| INP               | ≤ 200 ms                                                                                   |

Los efectos se hacen con CSS (gradientes, sombras, clip-path); ni canvas ni WebGL en v1.

## 7. Calidad y pruebas

| Nivel                 | Herramienta                           | Qué cubre                                                                   |
| --------------------- | ------------------------------------- | --------------------------------------------------------------------------- |
| Estático              | ESLint, Prettier                      | estilo, hooks, imports                                                      |
| Unitario / componente | Vitest + Testing Library              | render, roles/nombres accesibles, cambio de idioma                          |
| Programático          | `contrast.test.js`                    | pares de color AA del design system                                         |
| Paridad i18n          | `i18n/locales.test.js`                | las 4 locales tienen exactamente las mismas claves                          |
| Build                 | `vite build`                          | compila, tamaños de bundle                                                  |
| Visual / responsive   | Navegador (serial, 375/768/1280/1920) | Solo cuando se cambie layout o FX; ver política RAVS del stack gishikoMichi |

Scripts npm: `dev`, `build`, `preview`, `lint`, `format`, `test`, `test:watch`.

## 8. Deploy

- `npm run build` → `dist/`. `base` de Vite configurable con `VITE_BASE` (p. ej. `/meuPortfolio/` para GitHub Pages en el repo actual).
- CI/CD: `.github/workflows/deploy.yml` (GitHub Actions). En cada push a `main`: `npm ci → lint → test → build` con `VITE_BASE` tomado de `actions/configure-pages` y deploy con `actions/deploy-pages`. Los PR solo validan y construyen.
- URL: https://hxnzlhxrx.github.io/meuPortfolio/ (Pages con fuente "GitHub Actions"). `index.html` lleva `canonical`, `og:url` y `url` en el JSON-LD; `public/sitemap.xml` y `robots.txt` apuntan a esa URL. Si se cambia a dominio propio, actualizar esos cuatro sitios.

## 9. Seguridad y privacidad

- Sin backend, sin formularios, sin cookies, sin analytics en v1 → no hay datos personales de visitantes.
- Enlaces externos con `rel="noopener noreferrer"`.
- Fuentes auto-alojadas (no se envía IP del visitante a Google).
- Datos de contacto (teléfono, email) son públicos por decisión del autor; considerar ofuscar el teléfono si aparece spam.
- Dependencias: `npm audit` en CI; versiones fijadas por `package-lock.json`.

## 10. Registro de decisiones

| ADR                                           | Título                                                                                     | Estado   |
| --------------------------------------------- | ------------------------------------------------------------------------------------------ | -------- |
| [0001](./adr/0001-stack.md)                   | Stack React + Vite + JS/JSDoc + CSS Modules                                                | Aceptado |
| [0002](./adr/0002-i18n.md)                    | i18n con i18next, 4 idiomas empaquetados                                                   | Aceptado |
| [0003](./adr/0003-jsr-style-ip.md)            | Inspiración Jet Set Radio sin uso de IP de SEGA                                            | Aceptado |
| [0004](./adr/0004-popart-monocromo-bungee.md) | Pop-art monocromo, Bungee + Archivo (texto sustituido por Bricolage Grotesque, enmienda 2) | Aceptado |
| [0005](./adr/0005-bento-comic-grid.md)        | Layout en bento de cómic con splats y goteos                                               | Aceptado |
