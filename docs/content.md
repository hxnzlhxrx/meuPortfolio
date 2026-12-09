# content.md — Inventario de contenido e i18n

> Fuente original: `legacy/index.html` (PT-BR). Locales: `src/i18n/locales/{pt,en,es,fr}.json`. Datos invariantes: `src/data/*.js`.
> Estado de traducción: ✅ hecho · 🟡 borrador (revisar el autor) · ⬜ pendiente.

## 1. Estructura de claves

```
meta.title / meta.description                                   ✅
a11y.skipLink / mainNav / languageSwitcher / home / opensInNewTab  ✅
language.choose (título de la tarjeta de idioma)  ✅
nav.{about,skills,projects,education,contact}                    ✅
language.{pt,en,es,fr}                                          ✅
hero.greeting / tagline / ctaProjects / ctaContact               ✅
hero.photoAlt ({{current}}, {{total}}) / changePhoto / photoChanged  ✅ (EN/ES/FR 🟡)
sections.{about,skills,projects,education,contact}              ✅ (EN/ES/FR 🟡)
about.p1 / about.p2 (con <strong>, se renderizan con <Trans>)   ✅ (EN/ES/FR 🟡)
skills.groups.{mobile,web,ux}                                   ✅
projects.featured / stack / metrics                             ✅ (EN/ES/FR 🟡)
projects.items.{dovela,concierge,checkflow,fogo,ponto,rewards}.{kind,title,description,metric1,metric2}  ✅ (EN/ES/FR 🟡)
projects.items.<id>.shots.<n> (alt de cada captura) · projects.items.dovela.highlights.<n>.{title,text}  ✅ (EN/ES/FR 🟡)
projects.{links.*,shotsLabel,highlights}  ✅ (EN/ES/FR 🟡)
education.items.{frontend,reactNative,uxui,android,fullstack,electronics,engineering}  ✅ (EN/ES/FR 🟡)
contact.intro / contact.channels.{phone,email,linkedin,github,behance}  ✅ (EN/ES/FR 🟡)
footer.copyright…contactTitle / footer.quote                                   ✅ (EN/ES/FR 🟡)
```

El nombre "Hansel Hernandez" no se traduce: se pasa directamente al `GraffitiTitle` del Hero.

Los valores no traducibles (nombres de tecnologías, URLs, años, instituciones, números de métricas) viven en `src/data/`.

## 2. Inventario (fuente PT-BR) y estado

| Clave                      | PT-BR (fuente)                                                                                                                                                                                                                                                                                                                          | EN  | ES  | FR  |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --- | --- | --- |
| `hero.greeting`            | Olá, eu sou                                                                                                                                                                                                                                                                                                                             | ✅  | ✅  | ✅  |
| `hero.tagline`             | Desenvolvedor Full Stack & Mobile Multiplataforma (Android/iOS) · UX/UI Designer · Analista de Dados                                                                                                                                                                                                                                    | ✅  | ✅  | ✅  |
| `hero.ctaProjects`         | Ver projetos                                                                                                                                                                                                                                                                                                                            | ✅  | ✅  | ✅  |
| `hero.ctaContact`          | Entrar em contato                                                                                                                                                                                                                                                                                                                       | ✅  | ✅  | ✅  |
| `nav.*`                    | Sobre · Habilidades · Projetos · Formação · Contato                                                                                                                                                                                                                                                                                     | ✅  | ✅  | ✅  |
| `meta.*`                   | Hansel Hernandez — Desenvolvedor Full Stack & Mobile                                                                                                                                                                                                                                                                                    | ✅  | ✅  | ✅  |
| `a11y.*`, `language.*`     | Pular para o conteúdo · Idioma · …                                                                                                                                                                                                                                                                                                      | ✅  | ✅  | ✅  |
| `sections.*` (títulos)     | Quem é Hansel? · Habilidades técnicas · Projetos em destaque · Formação acadêmica · Vamos conversar?                                                                                                                                                                                                                                    | 🟡  | 🟡  | 🟡  |
| `about.title`              | (se reutiliza `sections.about`)                                                                                                                                                                                                                                                                                                         | —   | —   | —   |
| `about.p1`                 | Sou desenvolvedor mobile e web com alma de designer e mente de engenheiro. Formado em Engenharia Informática, já construí apps nativos e multiplataforma **(Kotlin + Jetpack Compose, React Native)** e sistemas web **(React, Node, Next.js)** do zero ao deploy — sempre com foco em escalabilidade e experiência do usuário (UX/UI). | ⬜  | ⬜  | ⬜  |
| `about.p2`                 | Mas código não é tudo: lidero equipes, facilito workshops e comunico em **4 idiomas** (pt, en, es, fr). Se você busca alguém que transforma ideias em produtos digitais de verdade — e ainda traduz necessidades de negócio em interfaces que funcionam, entre em contato!                                                              | ⬜  | ⬜  | ⬜  |
| `about.toast`              | Foto de perfil atualizada!                                                                                                                                                                                                                                                                                                              | ⬜  | ⬜  | ⬜  |
| `skills.title`             | Habilidades Técnicas                                                                                                                                                                                                                                                                                                                    | ⬜  | ⬜  | ⬜  |
| `skills.groups.*.title`    | Mobile Android/iOS · Web Full Stack · UX/UI Design                                                                                                                                                                                                                                                                                      | ⬜  | ⬜  | ⬜  |
| `projects.title`           | Projetos em Destaque                                                                                                                                                                                                                                                                                                                    | ⬜  | ⬜  | ⬜  |
| `projects.items.ponto`     | **Web App** — Sistema de Registro de Ponto com Biometria Facial. Sistema completo de controle de ponto com reconhecimento facial, gestão de usuários e geração de relatórios em tempo real. Implementação de autenticação segura e dashboard administrativo. Métricas: −40 % Tempo de Registro · 98 % Precisão                          | ⬜  | ⬜  | ⬜  |
| `projects.items.checkflow` | **Mobile App** — CheckFlow: App Multilíngue para Gestão de Tarefas. Aplicativo Android nativo desenvolvido em Kotlin com Jetpack Compose, oferecendo interface moderna e responsiva. Suporte completo para 4 idiomas (pt, en, es, fr) com sincronização em tempo real via Firebase. Métricas: 4 Idiomas · 5★ Avaliação                  | ⬜  | ⬜  | ⬜  |
| `projects.items.rewards`   | **Web Platform** — Plataforma de Recompensas Educativas. Plataforma gamificada para incentivar o aprendizado infantil através de missões, conquistas e sistema de pontos. Interface lúdica e intuitiva com foco em acessibilidade e usabilidade para crianças. Métricas: +70 % Engajamento · 100 % Acessível                            | ⬜  | ⬜  | ⬜  |
| `education.title`          | Formação Acadêmica                                                                                                                                                                                                                                                                                                                      | ⬜  | ⬜  | ⬜  |
| `education.items.*`        | 7 hitos (ver `src/data/education.js` y legacy)                                                                                                                                                                                                                                                                                          | ⬜  | ⬜  | ⬜  |
| `contact.title`            | Vamos conversar?                                                                                                                                                                                                                                                                                                                        | ⬜  | ⬜  | ⬜  |
| `contact.intro`            | Criador de apps mobile & web — ideia na cabeça? App no bolso! Entre em contato e vamos transformar sua visão em realidade digital.                                                                                                                                                                                                      | ⬜  | ⬜  | ⬜  |
| `footer.quote`             | "O futuro se programa hoje."                                                                                                                                                                                                                                                                                                            | ⬜  | ⬜  | ⬜  |

## 3. Guía de voz y tono (UX writing)

- **Voz:** cercana, enérgica, segura; segunda persona ("você" / "you" / "tú" / "vous").
- **Verbos primero** en CTAs: "Ver projetos", "Entrar em contato", "Trocar foto".
- **Titulares de grafiti** cortos (≤ 3 palabras cuando sea posible) para que la tipografía display respire; la explicación va en el cuerpo.
- **Jerga callejera con moderación**: se permite en etiquetas decorativas ("Skill Wall", "Tag Wall", "Start Line"), nunca en información esencial.
- **Métricas:** solo afirmaciones verificables (ver requirements.md §5).
- Mayúsculas: titulares display pueden ir en mayúsculas vía CSS (`text-transform`), el texto fuente se escribe en _sentence case_.

## 4. Cambios respecto al legacy

- Se restauran en la nav los enlaces a **Projetos** y **Contato** (estaban comentados).
- Emojis de íconos (📱💻🎨📞📧💼) se sustituyen por SVG propios (assets.md).
- Corregido "Multilingue" → "Multilíngue".
- Firma "gishikoDev" se mantiene como marca personal en header y footer.

## Actualización 2026-11-25 — CV del autor + certificado

Fuente: CV en PT pegado por el autor y certificado de TOTI "Análise de Dados" (25/06–23/10/2026, 184 h).

- **Hero:** se probó el título del CV y el autor prefirió volver al anterior ("Desenvolvedor Mobile & Web · UX/UI Designer · Poliglota").
- **Sobre:** p1/p2 reescritos desde "Perfil Profissional" + soft skills; nuevo bloque de idiomas (`src/data/languages.js`: ES nativo, PT y EN avanzado, FR intermedio). Se quitó Next.js (no figura en el CV).
- **Habilidades:** 4 grupos (Mobile multiplataforma, Web Full Stack, UX/UI, Ferramentas) con los ítems del CV; los ítems no técnicos se traducen (`skills.items.*`).
- **Formación:** 11 hitos (antes 7): Análise de Dados 2026, Front-End TOTI 2026, React Native y Front-End SENAI RJ 2025, UX/UI 2025, Android y Full Stack 2024, tres técnicos en electrónica 2017 (CENDITEC, ServiCell, Logros), Engenharia Informática IUTM 2009–2013.
- **Proyectos:** descripciones y stack de CheckFlow y Ponto según el CV. "Recompensas educativas" no figura en el CV: se mantiene hasta que el autor confirme. Métricas sin confirmar (ver requirements.md §5). Links a repos/demos: pendientes del autor.
- **Proyectos (2026-11-30):** se añaden Dovela Seguros (destacado), Digital Concierge y Fogo & Fritas con enlaces a demo, GitHub y Behance enviados por el autor. Textos a partir de los README, los sitios publicados y las capturas. CheckFlow: stack corregido según su repo (Room, ViewModel/LiveData, RecyclerView, Material; sin Compose ni Firebase). Digital Concierge se presenta como concepto no oficial (usa la marca de un hotel real).
- **Contacto:** sin cambios. El CV lista un segundo email (`hxnzlhxrx@gmail.com`) que no se añadió.
- Traducciones EN/ES/FR: generadas; pendiente la revisión nativa del autor.

## Actualización 2026-11-25 — Posicionamiento: Ingeniero de Producto

Indicado por el autor: "Desarrollador Full Stack, Mobile Multiplataforma (Android/iOS) React Native/Flutter-Rust, UX/UI Designer, Analista de datos — en conjunto, Ingeniero de Producto". Reemplaza al título anterior ("Desenvolvedor Mobile & Web · UX/UI Designer · Poliglota").

- `hero.tagline`, `about.p1` y `meta.title`/`meta.description` en los 4 idiomas; `index.html` (title, description, og/twitter, JSON-LD `jobTitle` y `knowsAbout`).
- Habilidades → Mobile: se añaden Flutter y Rust.
- Hero: se probó dejar solo "Ingeniero de Producto"; el autor prefirió el título con los roles ("Ingeniero de Producto · Desarrollador Full Stack & Mobile Multiplataforma (Android/iOS) · Diseñador UX/UI · Analista de Datos").

## Actualización 2026-12-05 — Posicionamiento: Desarrollador

Indicado por el autor: se quita "Ingeniero de Producto" del título profesional para promoverse como Dev en el mercado laboral.

- `hero.tagline` en los 4 idiomas: solo los roles ("Desarrollador Full Stack & Mobile Multiplataforma (Android/iOS) · Diseñador UX/UI · Analista de Datos").
- `meta.title` → "Hansel Hernandez — Desarrollador Full Stack & Mobile" (y equivalentes); `meta.description` sin "Ingeniero de Producto".
- `index.html`: `<title>`, description, og/twitter y JSON-LD `jobTitle`.
- Se conserva sin cambios el card "Quién es Hansel" (`about.p1`), que sigue mencionando "Ingeniero de Producto".

## Actualización 2026-12-06 — UX writing orientado a reclutadores

Reescritura de las tarjetas profesionales en los 4 idiomas para que un reclutador (y un ATS) encuentre las palabras clave del puesto. **Sin cambios en el título profesional** (`hero.tagline`, `meta.title`, `<title>`, JSON-LD `jobTitle`) ni en "Ingeniero de Producto" de `about.p1`.

- **Confirmado por el autor:** herramientas de datos (SQL, Excel/Google Sheets, Power BI, Python/Pandas); metodologías ágiles (Scrum/Kanban); liderazgo de equipos y talleres; pruebas automatizadas; deploy y CI/CD; métricas de Ponto y Recompensas (reales).
- **Sobre mí:** p1 con el stack por plataforma (React/TypeScript/Node.js · React Native/Flutter · Kotlin/Compose) y el ciclo completo (Figma, APIs REST, SQL, pruebas, CI/CD, datos); p2 con formación, ágil, liderazgo e idiomas.
- **Habilidades:** nueva tarjeta **Análisis de datos** (ícono chart-bar, tinta + lima); Web suma TypeScript, HTML5, CSS3, Tailwind CSS, Vite, Supabase (PostgreSQL), pruebas e i18n (todo usado en los proyectos); UX suma usabilidad y diseño responsive; "Herramientas" pasa a **Herramientas y metodologías** (Git/GitHub, CI/CD, Vercel, Netlify, GitHub Pages, Scrum/Kanban…). Escritorio: Web | UX y Datos | Herramientas a 6 columnas.
- **Proyectos:** descripciones con verbo de impacto + stack + palabras clave verificables (RBAC, Row Level Security, PostgreSQL, audit trail, MVVM, offline, SPA, deploy en Vercel/Netlify); Ponto recupera del legacy la gestión de usuarios y el panel con reportes.
- **Contacto:** la intro dice para qué rol está disponible el autor ("abierto a nuevas oportunidades").
- **SEO:** `meta.description` (4 idiomas), `og:description` y `knowsAbout` del JSON-LD con las mismas palabras clave.

## Actualización 2026-12-06 — Título profesional con tecnologías

Aprobado por el autor como prueba: `hero.tagline` pasa de los tres roles ("Desarrollador Full Stack & Mobile Multiplataforma (Android/iOS) · Diseñador UX/UI · Analista de Datos") a **"Desarrollador Full Stack & Mobile (React · React Native · Kotlin)"** (y equivalentes en PT/EN/FR), con las tecnologías más buscadas al principio. UX/UI y datos siguen en Sobre mí, Habilidades y `meta.description`. También el JSON-LD `jobTitle`. `meta.title` no cambia (ya era "Desarrollador Full Stack & Mobile"). Para volver atrás basta con restaurar `hero.tagline` y `jobTitle`.

## Actualización 2026-12-06 — Título profesional sin tecnologías

Indicado por el autor: las tecnologías ya están detalladas en el sitio, así que `hero.tagline` y el JSON-LD `jobTitle` quedan en **"Desenvolvedor Full Stack & Mobile"** (ES "Desarrollador Full Stack & Mobile", EN "Full Stack & Mobile Developer", FR "Développeur Full Stack & Mobile"), igual que `meta.title`. Sustituye a la versión con "(React · React Native · Kotlin)".

## Actualización 2026-12-06 — Título profesional: Mobile Multiplataforma (Android/iOS)

Indicado por el autor: `hero.tagline` y el JSON-LD `jobTitle` pasan a **"Desenvolvedor Full Stack & Mobile Multiplataforma (Android/iOS)"** (ES "Desarrollador Full Stack & Mobile Multiplataforma (Android/iOS)", EN "Full Stack & Cross-Platform Mobile Developer (Android/iOS)", FR "Développeur Full Stack & Mobile Multiplateforme (Android/iOS)"). Añade "multiplataforma", "Android" e "iOS" como palabras clave del título. `meta.title` sigue en "Desenvolvedor Full Stack & Mobile".

## Actualización 2026-12-06 — Footer con firma personal

Pedido del autor: el pie no tenía personalidad ni los elementos propios de un sitio personal. Nuevo contenido (PT/ES/EN/FR):

- **Firma**: nombre en letras de grafiti (`GraffitiTitle`, lima sobre tinta), título profesional (`hero.tagline`) y pastilla `footer.available` ("Disponível para novas oportunidades") con punto que late (quieto con movimiento reducido). Debajo, la frase en spray `footer.quote`.
- **Columnas**: `footer.navTitle` (las 5 secciones de `NAV_ITEMS`; en móvil en dos columnas) y `footer.contactTitle` (email, LinkedIn, GitHub, Behance; el teléfono queda en la sección Contacto).
- **Barra final**: `footer.copyright` ("© {{year}} Hansel Hernandez…", año actual), `footer.madeWith` ("Feito com React e Vite"), `footer.updated` + fecha de compilación (`__BUILD_DATE__`, inyectada por Vite en `vite.config.js`, en `<time>`), y `footer.by` + DevTag.
- Sin "volver arriba" en el pie: ya lo da el `BackToTop` flotante (aparecían dos flechas juntas).
- Sustituye a `footer.rights` + "gishikoDev".

## Actualización 2026-12-06 — FAB de contacto

`fab.contact`: PT "Fale comigo", ES "Hablemos", EN "Let's talk", FR "Parlons-en". Es la etiqueta y el nombre accesible del FAB que lleva a Contacto (ver `docs/design_system.md`).

## Actualización 2026-12-09 — Oferta para clientes (Serviços + Processo)

Pedido del autor: el sitio hablaba solo a reclutadores. Se añaden dos secciones para personas y empresas que quieran contratar soluciones a medida, sin quitar nada de lo dirigido a reclutadores. Orden nuevo: Hero · Sobre · **Serviços** · Habilidades · Projetos · **Processo** · Formação · Contato.

- **Serviços (`#servicos`, en la nav):** `sections.services`, `services.{eyebrow,intro,audienceTitle,audience.*,cta,ctaNote,fitLabel,deliverables,caseLink}` y `services.items.{web,mobile,ux,data}.{title,text,fit,tags.*}`. Cada servicio se escribe desde el **resultado para el cliente** (no desde la tecnología), con un "Ideal si…" para que el cliente se reconozca, entregables en etiquetas y un **caso real** como prueba (`caseStudy` en `src/data/services.js` → `#proj-<id>`).
- **Processo (`#processo`, sin enlace en la nav):** `sections.process`, `process.intro`, `process.steps.{talk,proposal,build,launch}.{title,text,output}` (cada paso dice qué recibe el cliente), `process.why.*` (diferenciales concretos) y `process.faq.*` (precio, plazo, clientes del exterior, "no sé de tecnología", después del lanzamiento) con `<details>` nativos y una salida por email (`process.faq.mailSubject`).
- **Email con plantilla:** `services.mail.{subject,body}`. La CTA principal de Serviços y de Contato abre un email con asunto y una guía (qué quiero crear, para quién, problema, plazo, presupuesto opcional): el cliente no parte de una hoja en blanco y el primer mensaje trae lo necesario para responder con una propuesta. El email directo sigue en "Onde me encontrar" y en "Copiar email".
- **Textos reescritos para los dos públicos:** `contact.intro`, `contact.ctaEmail` ("Conte sobre seu projeto"), `footer.available` ("Disponível para projetos e novas oportunidades") y `meta.description`; en `index.html`, description, og:description y JSON-LD `makesOffer` (4 servicios).
- **Promesas comerciales que el autor debe confirmar** (están en el copy): primera conversación sin costo (`services.ctaNote`, `process.steps.talk.output`), propuesta con precio definido y sin costos ocultos (`process.faq.items.cost`), reuniones según la zona horaria del cliente (`process.faq.items.abroad`) y disponibilidad para mantenimiento después del lanzamiento (`process.steps.launch`, `process.faq.items.after`). No se publican precios ni plazos en números.
- Traducciones EN/ES/FR: 🟡 revisión nativa del autor.
- **WhatsApp (2026-12-09, pedido del autor):** `contact.whatsapp` (PT "Chamar no WhatsApp") y `contact.whatsappMessage` (primer mensaje ya escrito). Botón en Contato y en la viñeta de Serviços; `wa.me` con el número del teléfono de `src/data/contact.js` (`whatsappHref`). No entra en `contactChannels` ni en el `sameAs` del JSON-LD: no es un perfil, es otra forma de escribir al mismo número.
- **Tarjeta "Sitios y plataformas web" (2026-12-09, pedido del autor):** tenía poco contenido para su tamaño (7 columnas junto a la intro). Se añaden:
  - `services.includesTitle` ("Incluído desde o primeiro dia") con tres estándares de calidad en `services.items.web.includes.{responsive,fast,accessible}.{title,text}`: pensado para el celular, rápido y con buena base de SEO, y accesible según las WCAG. Se omiten en móvil para que la carta del mazo no crezca;
  - las métricas confirmadas del caso Dovela (`projects.items.dovela.metric1/2`: 2 portales, 8 roles) junto al enlace al caso, con `services.proofLabel` como nombre accesible;
  - una segunda trama de líneas halftone abajo a la derecha (`stripes`).
  - Se activa por datos (`includes`, `proof`, `stripes` en `src/data/services.js`). Son estándares de oficio, no precios ni plazos; aun así, el autor debe confirmar que los cumple en cada entrega.
- **Hero (2026-12-09, pedido del autor):** `hero.pitch` (PT "Crio sites, apps e dashboards sob medida para pessoas e empresas, da ideia ao lançamento.") + enlace `hero.ctaServices` ("Ver serviços" → `#servicos`) bajo el título profesional, para que el cliente vea en la primera pantalla qué puede contratar.
