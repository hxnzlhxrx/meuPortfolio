# ADR-0001 — Stack: React + Vite + JavaScript/JSDoc + CSS Modules

- **Estado:** Aceptado · 2026-11-24
- **Contexto:** El portfolio legacy es HTML/CSS/JS sin build. Se quiere React, Node y Vite, con un estilo visual muy cargado (capas de sombras, clip-paths, gradientes) y un alcance de proyecto final de curso Front-End.

## Decisión

1. **React 19 + Vite 8** como SPA estática. Node se usa solo como entorno de herramientas (no hay servidor).
2. **JavaScript ESM + JSDoc** en lugar de TypeScript en v1, para mantener el nivel del curso y reducir fricción; `jsconfig.json`/JSDoc dan autocompletado. Migración a TS posible archivo a archivo.
3. **CSS Modules + custom properties** en lugar de Tailwind o CSS-in-JS: los efectos cel-shade necesitan reglas largas y específicas (text-shadow apilado, `paint-order`, `clip-path`) que quedan más claras en CSS; cero runtime; continuidad con los tokens del `style.css` legacy.
4. **Sin router ni gestor de estado**: una sola página, estado local + i18next.
5. **Sin librería de animación** en v1 (CSS + IntersectionObserver). `motion`/`framer-motion` solo si una interacción concreta lo justifica (nuevo ADR).

## Consecuencias

- ✅ Bundle pequeño, build rápido, curva de aprendizaje baja.
- ✅ Tokens visibles en DevTools y fáciles de tematizar.
- ⚠️ Sin tipos estáticos: se compensa con JSDoc, ESLint y tests de componentes.
- ⚠️ Generar `text-shadow` de muchas capas en CSS es verboso → se calcula en `GraffitiTitle` (JS) y se inyecta como custom property.

## Alternativas descartadas

- **Next.js / Astro**: SSR/SSG útil para SEO, pero exceden el requisito (React + Vite) y añaden complejidad. Reconsiderar si se agregan páginas de caso de estudio.
- **Tailwind**: rápido para layouts, pero los efectos clave serían clases arbitrarias largas.
- **TypeScript desde el inicio**: preferible a largo plazo; pospuesto por alcance.
