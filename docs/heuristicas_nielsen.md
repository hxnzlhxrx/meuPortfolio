# Auditoría — 10 heurísticas de Nielsen

Fecha: 2026-11-25 · Alcance: sitio completo (página única) · Método: revisión del código y tests automáticos. La verificación visual en navegador **no se ejecutó** (NOT_RUN).

| #   | Heurística                                     | Estado                 | Evidencia en el sitio                                                                                                                                                                                                                           |
| --- | ---------------------------------------------- | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Visibilidad del estado del sistema             | ✅                     | Nav con sección activa (`aria-current`, trazo de color); idioma activo (`aria-pressed`); aviso al cambiar de foto y **al copiar el email** (nuevo); botón volver arriba aparece tras una pantalla; la lata de spray muestra el pintado.         |
| 2   | Coincidencia con el mundo real                 | ✅                     | Textos en el idioma del visitante (4 idiomas, nombres nativos en el selector); íconos con texto visible (teléfono, email, redes); fechas y niveles de idioma en lenguaje común.                                                                 |
| 3   | Control y libertad del usuario                 | ✅                     | Enlace "saltar al contenido"; menú móvil se cierra con Esc, fondo o botón; secciones con ancla (`#`) compatibles con atrás/adelante; volver arriba; idioma cambiable en todo momento y recordado.                                               |
| 4   | Consistencia y estándares                      | ✅ (corregido)         | **Nuevo:** ícono visible ↗ en todo enlace que abre pestaña nueva (antes solo lo anunciaba el lector de pantalla). Botones, etiquetas y títulos usan los mismos componentes en todas las secciones.                                              |
| 5   | Prevención de errores                          | ✅ (corregido)         | **Nuevo:** botón "Copiar email" — `mailto:` no hace nada si el visitante no tiene cliente de correo; ahora hay una alternativa directa. Teléfono con formato internacional (`tel:+55…`).                                                        |
| 6   | Reconocer antes que recordar                   | ✅ (corregido)         | Header fijo con las 5 secciones siempre a la vista; `scroll-padding` para que el título no quede bajo el header. **Nuevo:** la frase del pie muestra "↻ cambiar color" (antes no había pista visible de que se podía pulsar).                   |
| 7   | Flexibilidad y eficiencia                      | ✅                     | Navegación completa por teclado, foco visible, atajo `?lng=xx` para compartir el sitio en un idioma, anclas directas a cada sección, parallax opcional (permiso iOS).                                                                           |
| 8   | Diseño estético y minimalista                  | ✅ con vigilancia      | Decoración `aria-hidden`, máx. 2 goteos por página, halos de contraste. Cada viñeta tiene un solo mensaje. Riesgo: el estilo pop es denso por diseño; mantener la regla de no añadir efectos que compitan con el texto.                         |
| 9   | Ayudar a reconocer, diagnosticar y recuperarse | ✅ (corregido)         | **Nuevo:** `ErrorBoundary` — si algo falla al renderizar se muestra qué pasó, botón "Recargar página" y enlace de email, en lugar de una página en blanco. **Nuevo:** si el portapapeles falla, el aviso muestra el email para copiarlo a mano. |
| 10  | Ayuda y documentación                          | ✅ (aplicación mínima) | Sitio informativo sin tareas complejas: la ayuda es contextual (pistas en botones: "Cambiar foto", "↻ cambiar color", "(se abre en una pestaña nueva)"). No requiere documentación aparte.                                                      |

## Pendientes (dependen de contenido del autor)

- **Proyectos sin enlaces** (repo/demo): cuando lleguen, cada tarjeta debe tener acción visible (#3, #6). Hoy son solo informativas.
- **Métricas de proyectos sin verificar** (#2, credibilidad): confirmar o retirar.
- **Página 404** (#9): se define en F5 con el hosting (rutas inexistentes → volver al inicio).

## Tests que cubren la auditoría

- `src/sections/Contact/Contact.test.jsx` — copiar email (éxito y fallo), enlaces externos con ícono y aviso.
- `src/components/layout/ErrorBoundary/ErrorBoundary.test.jsx` — pantalla de recuperación.
- `src/components/layout/Header/Header.test.jsx`, `src/App.test.jsx` — estado activo, menú, Esc, foto con aviso.
