# Hansel Hernandez — Portfolio

Portfolio personal de **Hansel Hernandez** (`</gishikoDev>`): Engenheiro de Produto, desarrollador full stack y mobile multiplataforma (Android/iOS), UX/UI designer y analista de datos.

Dirección de arte **pop-art monocromo** con energía street-art inspirada en _Jet Set Radio_: viñetas de papel y tinta sobre un tablero bento, letras corpóreas (Bungee), puntos Ben-Day, splats, goteos y tramas halftone. Es un homenaje estilístico, sin afiliación con SEGA y sin usar sus assets ([ADR-0003](docs/adr/0003-jsr-style-ip.md)).

## Qué incluye

- **Hero** con nombre en letras corpóreas, tagline y carrusel de 3 fotos de perfil.
- **Sobre mí**, **Habilidades** (Mobile, Web, UX/UI y herramientas) y **Formación** en línea de tiempo.
- **Proyectos**: 6 proyectos con stack, métricas, enlaces a demo / GitHub / Behance y capturas en una pila de cartas 3D (`CardSwap`) con arrastre, teclado y autoplay.
  - [Dovela Seguros](https://dovelaseguros.vercel.app/index.html) — portal de autogestión + back-office ([repo](https://github.com/hxnzlhxrx/PortalSegurosDovela))
  - [Digital Concierge](https://hospitalitydigitalconcierge.netlify.app/) — concepto de concierge digital para hotel ([repo](https://github.com/hxnzlhxrx/digital-concierge))
  - CheckFlow — app Android de tareas ([repo](https://github.com/hxnzlhxrx/CheckFlow) · [Behance](https://www.behance.net/gallery/227232767/checkFlow-%28Android-App%29))
  - Fogo & Fritas — prototipo UX/UI de alta fidelidad ([Figma](https://www.figma.com/design/k0mqQnicyFiVndLDCq6VY4/Prototipagem--2da.-Parte----Hansel-Hernandez?node-id=46-678) · [Behance](https://www.behance.net/gallery/227411343/Prototipo-Hamburgueria-Fogo-Fritas))
  - Registro de ponto con biometría facial y Recompensas educativas
- **Contacto** con copia del email al portapapeles y enlaces a LinkedIn, GitHub y Behance.
- **4 idiomas** (PT-BR, EN, ES, FR): arranca en el idioma del navegador y se cambia desde el botón del globo; la elección se recuerda.
- **Accesibilidad**: skip link, navegación por teclado, foco visible, decoración `aria-hidden`, contraste verificado por tests y respeto a `prefers-reduced-motion`.

## Stack

React 19 · Vite 8 · JavaScript + JSDoc · CSS Modules + design tokens · i18next · Vitest + Testing Library · ESLint + Prettier. Node.js ≥ 20.19 solo como tooling (sin backend).

## Empezar

```sh
npm install
npm run dev        # servidor de desarrollo
npm test           # tests (Vitest)
npm run lint       # ESLint
npm run build      # build de producción en dist/
npm run preview    # sirve dist/ localmente
```

**En línea:** https://hxnzlhxrx.github.io/meuPortfolio/ — cada push a `main` se valida y se publica en GitHub Pages con GitHub Actions (`.github/workflows/deploy.yml`). Build manual para Pages: `VITE_BASE=/meuPortfolio/ npm run build`.

Idioma forzado por URL: `?lng=en`, `?lng=es`, `?lng=fr`, `?lng=pt`.

### Notas de entorno (Windows)

- **Abre la terminal con el casing real de la ruta** (`...\Desktop\...`, no `...\desktop\...`). Si Vite/Vitest arrancan desde una ruta con distinto casing, cargan dos copias de React y los tests fallan con `Cannot read properties of null (reading 'useContext')`.
- `jsdom@31` (solo para tests) pide Node `^22.22.2 || ^24.15.0`. Con Node 24.12 funciona, pero `npm install` muestra `EBADENGINE`; se recomienda Node ≥ 24.15.

## Estructura

```
src/
  components/  fx/ (splats, goteos, halftone, parallax…) · layout/ (bento, header, footer) · ui/ (botones, CardSwap, títulos…)
  sections/    Hero · About · Skills · Projects · Education · Contact
  data/        contenido no traducible (proyectos, formación, contacto…)
  i18n/        configuración y locales pt/en/es/fr
  styles/      tokens, base, utilidades
  assets/      fotos, capturas de proyectos y texturas
docs/          diseño, design system, arquitectura, requisitos, contenido, assets y ADRs
legacy/        portfolio original en HTML/CSS/JS (referencia)
```

## Documentación

| Documento                                      | Contenido                                                          |
| ---------------------------------------------- | ------------------------------------------------------------------ |
| [docs/design.md](docs/design.md)               | Visión, moodboard, arquitectura de información, diseño por sección |
| [docs/design_system.md](docs/design_system.md) | Tokens, color, tipografía corpórea, componentes, motion, a11y      |
| [docs/architecture.md](docs/architecture.md)   | Stack, carpetas, i18n, rendimiento, pruebas, deploy                |
| [docs/requirements.md](docs/requirements.md)   | Requisitos y criterios de aceptación                               |
| [docs/content.md](docs/content.md)             | Inventario de contenido y estado de traducciones                   |
| [docs/assets.md](docs/assets.md)               | Registro de assets y licencias                                     |
| [docs/roadmap.md](docs/roadmap.md)             | Fases F1–F5                                                        |
| [docs/adr/](docs/adr/)                         | Decisiones de arquitectura                                         |

## Autor

Diseño y desarrollo: **`</gishikoDev>` — Hansel Hernandez** · [LinkedIn](https://www.linkedin.com/in/hansel-hernandez-34046a84/) · [GitHub](https://github.com/hxnzlhxrx) · [Behance](https://www.behance.net/hanselhernandez5)

© 2026 Hansel Hernandez. Todos los derechos reservados sobre el contenido, las fotos y las capturas.

## Licencias de terceros

- Fuentes: Bungee (David Jonathan Ross), Bricolage Grotesque (Mathieu Triay) y Rubik Burned (NaN, Hubert & Fischer), SIL Open Font License 1.1, auto-alojadas vía Fontsource.
- `src/components/ui/CardSwap` está adaptado de React Bits (licencia MIT); ver [docs/assets.md](docs/assets.md).
- Íconos: [Tabler Icons](https://tabler.io/icons) v3.51.0, licencia MIT © Paweł Kuna.
