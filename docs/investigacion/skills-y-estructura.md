# Veinte piezas nuevas y una carpeta delgada bastan

Start UC3M no necesita cien skills: necesita mantener lo que ya tiene instalado y añadir unas veinte piezas muy concretas que tapan los huecos reales del panel (pagos con Stripe, correo con Resend, pruebas de permisos en la base de datos, pruebas en navegador, seguridad automática, privacidad y documentación). Se han explorado **99 fichas de skills** (una "skill" es una carpeta con instrucciones que Claude carga solo cuando la tarea lo pide), con este resultado: **25 se adoptan, 9 ya están instaladas y se mantienen, 30 quedan como opción y 35 se descartan**. El método de trabajo ya lo cubre Superpowers, que está instalado y es la colección de este tipo mejor mantenida; instalar encima otro método (spec-kit, BMAD, feature-dev) solo crearía conflictos. Las skills más famosas de diseño (ui-ux-pro-max, taste-skill) se descartan a pesar de sus estrellas, porque generan estilos nuevos y el panel ya tiene marca y prototipo. Para la carpeta del proyecto, la documentación oficial de Claude Code y los repositorios punteros coinciden: un fichero de instrucciones corto (menos de 200 líneas) que siempre se carga, reglas por zona del código, unas pocas prohibiciones aplicadas por la herramienta y no por texto, y toda la documentación exhaustiva en `docs/`, que el agente abre solo cuando la tarea lo señala. La documentación se mantiene al día si actualizarla forma parte de cada tarea, no de una fase final. Límite importante: esta investigación se hizo leyendo repositorios públicos de GitHub y dos páginas oficiales; no se instaló ni ejecutó nada y los scripts de las skills no se auditaron.

## Lo instalado ya cubre el método; faltan pagos, correo, pruebas, seguridad y documentación

El punto de partida es mejor de lo que parece. **Superpowers** (339.611 estrellas, versión 7.1.0 del 11-12-2026, licencia MIT) aporta 15 skills de proceso: idear, planificar, desarrollo guiado por pruebas, depuración, verificación antes de dar algo por terminado, revisión y ramas ([README de Superpowers](https://github.com/obra/superpowers/blob/main/README.md), [API de GitHub](https://api.github.com/repos/obra/superpowers)). Está en el marketplace oficial de Anthropic y sus notas de versión documentan pruebas medidas: en la versión anterior un agente hizo commit en `main` sin permiso en 21 de 21 ejecuciones, y en ninguna con la nueva ([notas de versión](https://github.com/obra/superpowers/blob/main/RELEASE-NOTES.md)). Conviene comprobar que la copia instalada es la 7.1.0, porque esa versión obliga a crear rama al trabajar sobre `main` y acorta el proceso para arreglos pequeños. Las dos skills oficiales de Supabase y el plugin de Vercel, también instalados, cubren base de datos, autenticación, almacenamiento, funciones y variables de entorno ([supabase/agent-skills](https://github.com/supabase/agent-skills), [vercel/vercel-plugin](https://github.com/vercel/vercel-plugin)).

Lo que falta se agrupa en seis huecos. El primero es **Stripe**: nada de lo instalado lo cubre. La skill oficial `stripe-best-practices` dice que los webhooks (avisos que Stripe envía al servidor cuando ocurre un pago) nunca son opcionales, que la entrega del servicio va en el manejador de `checkout.session.completed` y `checkout.session.async_payment_succeeded` y no en la página de éxito, y que hay que verificar la firma antes de procesar nada ([stripe-best-practices](https://github.com/stripe/ai/blob/main/skills/stripe-best-practices/SKILL.md)). Como esa skill no trata la idempotencia (que un mismo aviso recibido dos veces no dé acceso dos veces), se completa con `webhook-handler-patterns` de Hookdeck, la única skill dedicada a ello que se encontró ([webhook-handler-patterns](https://github.com/hookdeck/webhook-skills/blob/main/skills/webhook-handler-patterns/SKILL.md)). Esto encaja con vuestro diseño: el pago sigue en Neon + Stripe y el webhook concede el acceso en Supabase.

El segundo hueco son las **pruebas de permisos**. RLS (seguridad a nivel de fila) es la regla de Postgres que decide qué filas ve cada usuario; con 15 tablas es el punto donde más daño hace un error. Las skills oficiales de Supabase explican cómo escribir las políticas, pero su carpeta de referencias no contiene ninguna prueba ([referencias](https://github.com/supabase/agent-skills/tree/main/skills/supabase-postgres-best-practices/references)). La skill `supabase-rls-policies` enseña a demostrarlas con pgTAP (pruebas escritas en SQL) entrando como dos usuarios distintos y rompiendo la política a propósito para ver que la prueba falla ([supabase-rls-policies](https://github.com/github/awesome-copilot/blob/main/skills/supabase-rls-policies/SKILL.md)). Ninguna skill de seguridad genérica entiende RLS, así que esta pieza no tiene sustituto.

El tercero son las **pruebas en navegador**. Microsoft recomienda a los agentes de código su skill `playwright-cli` frente al servidor MCP, porque consume menos contexto ([README de playwright-mcp](https://github.com/microsoft/playwright-mcp/blob/main/README.md)). Sirve para probar el inicio de sesión, las vistas protegidas y el check-in por QR, y es la vía práctica para comparar capturas de pantalla, ya que no se encontró ninguna skill fiable de regresión visual. El cuarto es la **seguridad automática**: el plugin `security-guidance` de Anthropic avisa en cada edición, revisa el diff al acabar el turno y revisa los commits, incluida la detección de claves reales de unos 20 proveedores ([security-guidance](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/security-guidance)). Se complementa con `security-review` de Sentry, que solo informa de hallazgos de alta confianza tras seguir el flujo de datos ([security-review](https://github.com/getsentry/skills/blob/main/skills/security-review/SKILL.md)), y con un escaneo profundo de `claude-security` antes del lanzamiento.

El quinto es **correo y privacidad**. Resend publica tres skills útiles: la API, plantillas con React y buenas prácticas de entregabilidad y cumplimiento ([resend/resend-skills](https://github.com/resend/resend-skills)). Para protección de datos la oferta es pobre: la única skill de ingeniería aprovechable es `gdpr-compliant`, inspirada en la guía de la autoridad francesa, que pide plazo de conservación por tabla y vías para ejercer derechos ([gdpr-compliant](https://github.com/github/awesome-copilot/blob/main/skills/gdpr-compliant/SKILL.md)). No cubre la normativa española ni sustituye asesoramiento legal; habrá que añadirle una nota propia sobre CV, registro de socios y datos de asistencia. El sexto hueco es la **documentación**: Superpowers no tiene skills para decisiones, changelog ni descripciones de PR. Lo cubren `documentation-and-adrs`, que además detecta cuándo la documentación se ha desviado del código ([documentation-and-adrs](https://github.com/addyosmani/agent-skills/blob/main/skills/documentation-and-adrs/SKILL.md)), `pr-writer` de Sentry y `commit-commands` de Anthropic.

En diseño el criterio es distinto del resto: como la marca y el prototipo existen, valen más las skills que revisan, miden y pulen que las que inventan un estilo. Tres de las copias comunitarias dentro de vuestro `audit-suite` están anticuadas: la de Emil Kowalski tiene 108 líneas frente a las 678 del original, que ahora convive con otras 22 skills ([emil-design-eng](https://github.com/emilkowalski/skills/blob/main/skills/emil-design-eng/SKILL.md)), y la copia de `web-design-guidelines` es la 1.0.0, que descarga las reglas de internet en cada revisión, mientras que la 1.1.0 las trae incluidas ([web-design-guidelines](https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/SKILL.md)). Renovar esas copias es la mejora más barata. Lo nuevo de verdad para un panel pensado para móvil son `mobile-native`, `gestures` y `fix-layout-shift` de Emil ([emilkowalski/skills](https://github.com/emilkowalski/skills)), el barrido de anchuras con capturas de Jakub Krehel ([jakubkrehel/skills](https://github.com/jakubkrehel/skills)) y una herramienta que mida accesibilidad en una página real, no leyendo código.

### El conjunto recomendado, por fases

Instalar todo de golpe es un error: cargar enteras las suites de Emil (23), Jakub (17) y vectorlab (20) pondría unas 60 descripciones de diseño solapadas en contexto y Claude no sabría cuál activar. La tabla ordena las incorporaciones según cuándo hacen falta. Los comandos son los que recogen las notas; donde no hay comando literal se indica.

| Fase | Pieza | Para qué en el panel | Instalación |
|---|---|---|---|
| 0. Antes de programar | Superpowers (mantener, actualizar a 7.1.0) | Método: idear, planificar, pruebas primero, verificar | `/plugin install superpowers@claude-plugins-official` |
| 0 | security-guidance | Avisos de seguridad y detección de claves en cada edición y commit | Marketplace oficial; patrón `/plugin install <nombre>@claude-plugins-official` (comando literal no recogido en las notas; confirmar el nombre en `/plugin`) |
| 0 | typescript-lsp y commit-commands | Navegación con tipos; `/commit` y `/commit-push-pr` | Mismo marketplace y mismo patrón |
| 0 | Astro Docs MCP | Astro no publica ninguna skill oficial; esta es su guía para IA | `claude mcp add --transport http astro-docs https://mcp.docs.astro.build/mcp` |
| 0 | skill-scanner (Sentry) | Revisar cada skill de terceros antes de añadirla | `claude plugin marketplace add getsentry/skills` y `claude plugin install sentry-skills@sentry-skills`, o `npx skills add getsentry/skills` |
| 1. Backend | Plugin de Stripe (`stripe-best-practices`, `stripe-docs`) | Webhook, claves restringidas, API al día | `claude plugin install stripe@claude-plugins-official` |
| 1 | `webhook-handler-patterns` y `stripe-webhooks` | Idempotencia, orden, reintentos, firma | Copiar solo esas dos carpetas a `.claude/skills/` (el repositorio tiene 895 skills) |
| 1 | `supabase-rls-policies` | Pruebas pgTAP de las políticas | Copiar esa carpeta a `.claude/skills/` (la colección tiene 495) |
| 1 | `resend`, `react-email`, `email-best-practices` | Envío, plantillas en React, SPF/DKIM/DMARC | `npx skills add resend/resend-skills` |
| 1 | `gdpr-compliant` | Privacidad desde el diseño | Copiar la carpeta a `.claude/skills/` y añadir nota propia |
| 2. Interfaz y pruebas | playwright-cli | Pruebas de extremo a extremo y capturas | `npm install -g @playwright/cli@latest` y `playwright-cli install --skills` (Node.js 20 o superior) |
| 2 | Suite de Emil Kowalski | Móvil, gestos, saltos de maquetación, animación | `/plugin marketplace add emilkowalski/skills` |
| 2 | Jakub Krehel: `interface-review`, `viewport-audit`, `better-accessibility`, `state-machine` | Revisión de una rama, barrido de anchuras, WCAG 2.2 | `npx skills add jakubkrehel/skills --skill <nombre>` (sintaxis general de la CLI; no confirmada en el README de este repositorio) |
| 2 | Addy Osmani: `accessibility`, `core-web-vitals` | Patrones WCAG 2.2 en código; rendimiento | `npx skills add addyosmani/web-quality-skills --skill <nombre>` (misma salvedad) |
| 2 | Chrome DevTools (`a11y-debugging`, `cookie-debugging`) | Medir accesibilidad en página real; depurar cookies de sesión de Supabase | `/plugin marketplace add ChromeDevTools/chrome-devtools-mcp` y `/plugin install chrome-devtools-mcp@chrome-devtools-plugins` |
| 2 | `web-design-guidelines` 1.1.0 (renovar) | Reglas incluidas, sin descarga de red | `npx skills add vercel-labs/agent-skills --skill web-design-guidelines -a claude-code` |
| 3. PR y lanzamiento | pr-review-toolkit | Revisión de PR con seis agentes | Marketplace oficial, mismo patrón |
| 3 | `pr-writer` y `security-review` (Sentry) | Descripción del PR; revisión de seguridad a demanda | Vienen con el paquete de Sentry de la fase 0 |
| 3 | `documentation-and-adrs` | Decisiones y detección de documentación desviada | `npx skills add addyosmani/agent-skills --skill documentation-and-adrs` (misma salvedad) |
| 3 | claude-security | Un escaneo profundo antes de lanzar | Marketplace oficial, mismo patrón |

Dos decisiones acompañan a la tabla. La primera es nombrar un único revisor por momento: Superpowers al acabar cada tarea, pr-review-toolkit en el PR y `full-audit` de audit-suite solo en hitos. La segunda es fijar versiones. La CLI `npx skills` guarda un fichero `skills-lock.json` que permite restaurar las mismas skills con `npx skills install` ([README de vercel-labs/skills](https://github.com/vercel-labs/skills/blob/main/README.md)), y el marketplace de Anthropic fija cada plugin de proveedor a un commit concreto ([marketplace.json](https://github.com/anthropics/claude-plugins-official/blob/main/.claude-plugin/marketplace.json)). En una asociación donde el equipo rota cada curso, eso es lo que hace reproducible el entorno. Stripe avisa además de que las skills instaladas a mano no se actualizan solas y pide ejecutar `npx skills update -y` ([README de stripe/ai](https://github.com/stripe/ai/blob/main/README.md)).

Quedan tres huecos que ninguna skill pública cubre y que conviene resolver con skills propias, escritas con `skill-creator` (ya instalada): la integración de la sesión de Supabase con Astro en servidor, las reglas de almacenamiento privado para los CV y el flujo de check-in por QR.

## Catálogo: 99 fichas exploradas, 25 se adoptan y 35 se descartan

Cada ficha es una skill o un grupo de skills hermanas del mismo repositorio que comparten veredicto; contadas una a una, las skills leídas dentro de esas fichas son más. Las estrellas son las verificadas el 17-12-2026 en la API de GitHub a través de vuestro Chrome; "n/v" significa que ese repositorio no estaba en la verificación y sus estrellas no se comprobaron. Los veredictos son: ADOPTAR, YA INSTALADA (mantener), QUIZÁ (solo si se da la condición indicada) y DESCARTAR.

### Método, revisión, git y documentación (30 fichas)

| Nº | Skill o paquete | Repositorio | Estrellas | Veredicto | Motivo |
|---|---|---|---|---|---|
| 1 | superpowers (15 skills) | [obra/superpowers](https://github.com/obra/superpowers) | 339.611 | YA INSTALADA | Columna vertebral del método; actualizar a 7.1.0 |
| 2 | pr-review-toolkit | [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/pr-review-toolkit) | 50.088 | ADOPTAR | Seis agentes: pruebas, fallos silenciosos, tipos, simplificación |
| 3 | code-review (Anthropic) | mismo | 50.088 | DESCARTAR | Alternativa al 2; no instalar ambos |
| 4 | code-simplifier | mismo | 50.088 | QUIZÁ | Ya viene como agente dentro del 2 |
| 5 | commit-commands | mismo | 50.088 | ADOPTAR | Commit, push y PR en un comando |
| 6 | claude-md-management | mismo | 50.088 | QUIZÁ | Útil, pero su texto contradice la documentación actual; `/doctor prompt-audit` ya viene de serie |
| 7 | claude-code-setup | mismo | 50.088 | QUIZÁ | Usar una vez para que recomiende hooks y skills |
| 8 | typescript-lsp | mismo | 50.088 | ADOPTAR | Barato y sin solapes |
| 9 | hookify | mismo | 50.088 | QUIZÁ | Solo si se quieren crear hooks desde reglas en Markdown |
| 10 | feature-dev | mismo | 50.088 | DESCARTAR | Duplica Superpowers |
| 11 | doc-coauthoring | [anthropics/skills](https://github.com/anthropics/skills) | 208.995 | QUIZÁ | Para documentos de diseño largos |
| 12 | documentation-and-adrs | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | 125.449 | ADOPTAR | Decisiones y detección de documentación desviada |
| 13 | git-workflow-and-versioning, context-engineering, ci-cd-and-automation | mismo | 125.449 | QUIZÁ | Referencia opcional; la tercera, cuando haya CI |
| 14 | code-review-and-quality, test-driven-development, spec-driven-development, planning-and-task-breakdown, code-simplification | mismo | 125.449 | DESCARTAR | Duplican Superpowers |
| 15 | domain-modeling (con grill-with-docs) | [mattpocock/skills](https://github.com/mattpocock/skills) | 350.563 | QUIZÁ | Alternativa corta al 12; añade glosario |
| 16 | handoff, to-spec, to-tickets | mismo | 350.563 | QUIZÁ | Relevo entre sesiones; tickets si se usa GitHub Issues |
| 17 | git-guardrails-claude-code | mismo | 350.563 | DESCARTAR | Escribe hooks; ya tenéis `guard.ps1` |
| 18 | tdd, code-review, diagnosing-bugs | mismo | 350.563 | DESCARTAR | Duplican Superpowers |
| 19 | pr-writer | [getsentry/skills](https://github.com/getsentry/skills) | 1.255 | ADOPTAR | Descripciones de PR pensadas para quien revisa; trae evaluaciones |
| 20 | iterate-pr | mismo | 1.255 | QUIZÁ | Bucle autónomo; necesita `gh` y CI |
| 21 | commit, create-branch, find-bugs, code-review | mismo | 1.255 | DESCARTAR | Convenciones propias de Sentry; cubierto por 2 y 5 |
| 22 | agents-md, claude-settings-audit | mismo | 1.255 | QUIZÁ | Solapan con 6 y 7 |
| 23 | architecture-decision-records, changelog-automation | [wshobson/agents](https://github.com/wshobson/agents) | 43.878 | QUIZÁ | Única skill dedicada a changelog; mejor una propia y corta |
| 24 | tdd-workflows, comprehensive-review, debugging-toolkit, code-refactoring, unit-testing | mismo | 43.878 | DESCARTAR | Genéricas y redundantes |
| 25 | Comandos de spec-kit | [github/spec-kit](https://github.com/github/spec-kit) | 156.030 | DESCARTAR | Método rival; se toman sus plantillas |
| 26 | OpenSpec | [Fission-AI/OpenSpec](https://github.com/Fission-AI/OpenSpec) | 77.297 | DESCARTAR | Se toma la idea de archivar cambios, no la herramienta |
| 27 | BMAD Method v7 | [bmad-code-org/BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD) | 56.943 | DESCARTAR | El más pesado; estructura inestable entre versiones |
| 28 | Agent OS v3 | [buildermethods/agent-os](https://github.com/buildermethods/agent-os) | 5.699 | DESCARTAR | Se toma la idea de índice de normas |
| 29 | ai-dev-tasks | [snarktank/ai-dev-tasks](https://github.com/snarktank/ai-dev-tasks) | 7.797 | DESCARTAR | Sin verificación ni reglas; último push 05-11-2025 |
| 30 | cc-sdd (formato Kiro) | [gotalab/cc-sdd](https://github.com/gotalab/cc-sdd) | 3.812 | DESCARTAR | Se toma el formato EARS, no el port |

### Pruebas (4 fichas)

| Nº | Skill o paquete | Repositorio | Estrellas | Veredicto | Motivo |
|---|---|---|---|---|---|
| 31 | playwright-cli | [microsoft/playwright-cli](https://github.com/microsoft/playwright-cli) | 16.073 | ADOPTAR | Oficial, mismo lenguaje que el proyecto, eficiente en contexto |
| 32 | webapp-testing | [anthropics/skills](https://github.com/anthropics/skills/tree/main/skills/webapp-testing) | 208.995 | DESCARTAR | Basada en Python; se elige la 31 |
| 33 | agent-browser, plugin playwright (MCP), playwright-skill de lackeyjb | [vercel-labs/agent-browser](https://github.com/vercel-labs/agent-browser), [microsoft/playwright-mcp](https://github.com/microsoft/playwright-mcp), [lackeyjb/playwright-skill](https://github.com/lackeyjb/playwright-skill) | n/v, 41.164, n/v | DESCARTAR | Terceras opciones solapadas; la última, sin cambios desde agosto |
| 34 | property-based-testing | [trailofbits/skills](https://github.com/trailofbits/skills) | 9.002 | QUIZÁ | Más adelante, para lógica de validación |

### Stack: Supabase, Vercel, Stripe, Resend, Astro (26 fichas)

| Nº | Skill o paquete | Repositorio | Estrellas | Veredicto | Motivo |
|---|---|---|---|---|---|
| 35 | supabase | [supabase/agent-skills](https://github.com/supabase/agent-skills) | 3.248 | YA INSTALADA | Base del backend: Auth, RLS, Storage, migraciones |
| 36 | supabase-postgres-best-practices | mismo | 3.248 | YA INSTALADA | Cargar antes de cada migración o política |
| 37 | supabase-rls-policies | [github/awesome-copilot](https://github.com/github/awesome-copilot/blob/main/skills/supabase-rls-policies/SKILL.md) | 42.212 | ADOPTAR | Pruebas pgTAP de RLS; copiar solo esta |
| 38 | Plugin vercel (funciones, entorno, firewall, verificación y más) | [vercel/vercel-plugin](https://github.com/vercel/vercel-plugin) | n/v | YA INSTALADA | Cubre hosting y funciones |
| 39 | stripe-best-practices | [stripe/ai](https://github.com/stripe/ai) | 2.139 | ADOPTAR | Webhook, firma, claves restringidas |
| 40 | stripe-docs | mismo | 2.139 | ADOPTAR | Viene con el plugin; evita API anticuada |
| 41 | stripe-implementation-planner y resto (projects, pay, connect, metronome, apps, directory) | mismo | 2.139 | DESCARTAR | El pago ya existe; fuera de alcance |
| 42 | webhook-handler-patterns | [hookdeck/webhook-skills](https://github.com/hookdeck/webhook-skills) | 104 | ADOPTAR | Idempotencia, orden y reintentos |
| 43 | stripe-webhooks | mismo | 104 | ADOPTAR | Verificación de firma con ejemplos; usar como referencia |
| 44 | resend-webhooks, supabase-webhooks | mismo | 104 | QUIZÁ | Solo si se gestionan rebotes o Auth Hooks |
| 45 | resend | [resend/resend-skills](https://github.com/resend/resend-skills) | 224 | ADOPTAR | API de envío, claves de idempotencia |
| 46 | react-email | mismo | 224 | ADOPTAR | Plantillas en React en lugar de HTML a mano |
| 47 | email-best-practices | mismo | 224 | ADOPTAR | SPF/DKIM/DMARC y cumplimiento |
| 48 | resend-cli, agent-email-inbox | mismo | 224 | DESCARTAR | No hacen falta en un panel pequeño |
| 49 | react-best-practices | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | 36.041 | YA INSTALADA | Está dos veces (vercel y audit-suite); muchas reglas son de Next.js |
| 50 | composition-patterns | mismo | 36.041 | QUIZÁ | Cuando crezca la librería de componentes |
| 51 | react-view-transitions, deploy-to-vercel, vercel-cli-with-tokens | mismo | 36.041 | DESCARTAR | Orientada a Next.js; el resto lo cubre el plugin |
| 52 | CLI `npx skills` (con find-skills) | [vercel-labs/skills](https://github.com/vercel-labs/skills) | 44.026 | ADOPTAR | Instalador con fichero de bloqueo de versiones |
| 53 | Astro Docs MCP (no es una skill) | [Astro: Build with AI](https://docs.astro.build/en/guides/build-with-ai/) | no aplica | ADOPTAR | Única guía oficial de Astro para IA |
| 54 | context7 | [upstash/context7](https://github.com/upstash/context7) | 66.549 | QUIZÁ | Documentación al día de cualquier librería |
| 55 | Plugin de Sentry (get-started, instrument, debug-issue) | [getsentry/plugin-claude](https://github.com/getsentry/plugin-claude) | n/v | QUIZÁ | Solo si se decide usar Sentry |
| 56 | chrome-devtools (a11y-debugging, cookie-debugging, debug-optimize-lcp) | [ChromeDevTools/chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp) | 63.858 | ADOPTAR | Mide en página real; depura cookies de sesión |
| 57 | web-perf, turnstile-spin | [cloudflare/skills](https://github.com/cloudflare/skills) | n/v | DESCARTAR | El hosting es Vercel |
| 58 | mcp-builder, mcp-server-dev, plugin-dev, claude-api, web-artifacts-builder | [anthropics/skills](https://github.com/anthropics/skills) | 208.995 | DESCARTAR | No hacen falta para construir el panel |
| 59 | Postgres genéricas de Timescale, PlanetScale, Neon, awesome-copilot, wshobson y everything-claude-code | [timescale/pg-aiguide](https://github.com/timescale/pg-aiguide) y otros | n/v en su mayoría | DESCARTAR | Darían consejos en conflicto con la 36 |
| 60 | better-auth, Inngest | [better-auth/skills](https://github.com/better-auth/skills), [inngest/inngest-skills](https://github.com/inngest/inngest-skills) | n/v | DESCARTAR | Fuera del stack |

### Seguridad y privacidad (15 fichas)

| Nº | Skill o paquete | Repositorio | Estrellas | Veredicto | Motivo |
|---|---|---|---|---|---|
| 61 | security-guidance | [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/security-guidance) | 50.088 | ADOPTAR | Automático; añade coste y algo de latencia |
| 62 | claude-security | [mismo](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/claude-security) | 50.088 | ADOPTAR | Una vez por hito; consume muchos tokens |
| 63 | Acción `/security-review` | [anthropics/claude-code-security-review](https://github.com/anthropics/claude-code-security-review) | n/v | DESCARTAR | Sin commits desde febrero de 2026 |
| 64 | security-review (Sentry) | [getsentry/skills](https://github.com/getsentry/skills/blob/main/skills/security-review/SKILL.md) | 1.255 | ADOPTAR | Ligera, solo lectura, pocos falsos positivos |
| 65 | skill-scanner | mismo | 1.255 | ADOPTAR | Filtro previo para toda skill de terceros |
| 66 | security-model, secret-serialization, gha-security-review | mismo | 1.255 | QUIZÁ | Documentar invariantes; secretos en logs; cuando haya CI |
| 67 | insecure-defaults | [trailofbits/skills](https://github.com/trailofbits/skills/tree/main/plugins/insecure-defaults) | 9.002 | QUIZÁ | Auditoría de configuración antes de lanzar |
| 68 | differential-review, supply-chain-risk-auditor | mismo | 9.002 | QUIZÁ | Solapa con 61 y 64; la segunda trae 8 scripts que revisar |
| 69 | sharp-edges, fp-check, variant-analysis, audit-context-building, static-analysis | mismo | 9.002 | DESCARTAR | Para auditores profesionales |
| 70 | code-security, semgrep | [semgrep/skills](https://github.com/semgrep/skills) | n/v | QUIZÁ | Sólida, pero parada desde julio y con licencia no estándar |
| 71 | security-best-practices (OpenAI), owasp-security, CodeGuard, security-reviewer de Jeffallan | [openai/skills](https://github.com/openai/skills) y otros | n/v | DESCARTAR | Duplican la 64 o están paradas |
| 72 | gdpr-compliant | [github/awesome-copilot](https://github.com/github/awesome-copilot/blob/main/skills/gdpr-compliant/SKILL.md) | 42.212 | ADOPTAR | Mejor skill de privacidad hallada; necesita nota española |
| 73 | gdpr-data-handling | [wshobson/agents](https://github.com/wshobson/agents) | 43.878 | DESCARTAR | Más pobre que la 72 |
| 74 | compliance-check | [anthropics/knowledge-work-plugins](https://github.com/anthropics/knowledge-work-plugins) | n/v | QUIZÁ | Una vez antes de lanzar; es legal, no de código |
| 75 | skill-scanner de Cisco, agent-scan de Snyk (herramientas) | [cisco-ai-defense/skill-scanner](https://github.com/cisco-ai-defense/skill-scanner), [snyk/agent-scan](https://github.com/snyk/agent-scan) | n/v | QUIZÁ | Alternativa a la 65 |

### Diseño, experiencia de uso y accesibilidad (24 fichas)

| Nº | Skill o paquete | Repositorio | Estrellas | Veredicto | Motivo |
|---|---|---|---|---|---|
| 76 | Suite de Emil Kowalski (mobile-native, gestures, fix-layout-shift, break-ui, animate y otras) | [emilkowalski/skills](https://github.com/emilkowalski/skills) | 66.295 | ADOPTAR | Sustituye dos copias locales anticuadas; sin scripts |
| 77 | interface-review, viewport-audit, better-accessibility, state-machine | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) | 14.277 | ADOPTAR | Solo estas cuatro; el resto solapa con vectorlab |
| 78 | make-interfaces-feel-better | [jakubkrehel/make-interfaces-feel-better](https://github.com/jakubkrehel/make-interfaces-feel-better) | n/v | YA INSTALADA | Copia vieja; se sustituye por la 77 |
| 79 | web-design-guidelines | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | 36.041 | YA INSTALADA | Renovar a la 1.1.0 |
| 80 | accessibility, core-web-vitals | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) | 3.321 | ADOPTAR | WCAG 2.2 en código; último push 24-08-2026 |
| 81 | performance, best-practices, seo, web-quality-audit | mismo | 3.321 | QUIZÁ | Más útiles para la web pública |
| 82 | impeccable (24 comandos y detector) | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | 127.660 | QUIZÁ | Duplica vuestro conjunto de revisión e instala tres hooks; como mucho, su detector en CI |
| 83 | AccessLint (scan, inspect, audit, fix, diff) | [accesslint/claude-marketplace](https://github.com/accesslint/claude-marketplace) | n/v | QUIZÁ | Mide de verdad, pero sin licencia en la raíz y con MCP sin versión fijada |
| 84 | shadcn | [shadcn-ui/ui](https://github.com/shadcn-ui/ui/blob/main/skills/shadcn/SKILL.md) | 130.878 | QUIZÁ | Solo si el panel usa shadcn/ui |
| 85 | interface-design | [Dammyjay93/interface-design](https://github.com/Dammyjay93/interface-design) | 6.147 | QUIZÁ | La única popular centrada en paneles; parada desde junio |
| 86 | frontend-design | [anthropics/skills](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md) | 208.995 | YA INSTALADA | Coincide con la versión actual |
| 87 | baseline-ui, fixing-accessibility, fixing-motion-performance y otras | [ibelick/skills](https://github.com/ibelick/skills) | n/v | DESCARTAR | Aportan poco sobre vectorlab y Emil |
| 88 | Registro ui-skills | [ibelick/ui-skills](https://github.com/ibelick/ui-skills) | 12.377 | DESCARTAR | No es una skill; sirve como índice para descubrir |
| 89 | overlays, alignment | [raphaelsalaja/skill](https://github.com/raphaelsalaja/skill) | n/v | QUIZÁ | Miden sobre página real; 26 scripts que revisar |
| 90 | taste-skill | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | 130.271 | DESCARTAR | Para webs de empresa; hook de parada de hasta 600 s y descargas de red |
| 91 | ui-ux-pro-max | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 164.889 | DESCARTAR | Elige estilos y paletas; ya tenéis marca |
| 92 | Skills oficiales de GSAP | [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | n/v | QUIZÁ | Solo si el panel mantiene GSAP |
| 93 | react-doctor | [millionco/react-doctor](https://github.com/millionco/react-doctor) | n/v | QUIZÁ | Solapa con la 49 |
| 94 | userinterface-wiki, design-motion-principles | [raphaelsalaja/userinterface-wiki](https://github.com/raphaelsalaja/userinterface-wiki), [kylezantos/design-motion-principles](https://github.com/kylezantos/design-motion-principles) | n/v | DESCARTAR | Paradas y superadas por sus fuentes |
| 95 | refactoring-ui, ui-design de wshobson, bencium, mengto | [s0xdk/refactoring-ui-skill](https://github.com/s0xdk/refactoring-ui-skill) y otros | n/v salvo wshobson (43.878) | DESCARTAR | Todo cubierto por lo instalado |
| 96 | accessibility-agents (113 skills) | [Community-Access/accessibility-agents](https://github.com/Community-Access/accessibility-agents) | n/v | DESCARTAR | Demasiado pesada y en gran parte fuera de tema |
| 97 | Skills de Stitch y de Figma | [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills), [figma/mcp-server-guide](https://github.com/figma/mcp-server-guide) | n/v | DESCARTAR | Atadas a herramientas que no usáis |
| 98 | theme-factory, brand-guidelines, canvas-design | [anthropics/skills](https://github.com/anthropics/skills) | 208.995 | DESCARTAR | Temas prefabricados y marca de Anthropic |
| 99 | Plugins locales: ui-design-review, vectorlab-ux-skills, design, website-design, resto de audit-suite, copywriting-kit, marketing | Entorno del usuario | no aplica | YA INSTALADA | Vectorlab como capa de reglas siempre activa; valorados solo por su descripción |

Fuera del recuento quedan los agregadores que se abrieron solo para descartarlos (por ejemplo, uno con 502 skills y 946 scripts y otro con 1.092 skills), TDD Guard, que aparece en listas pero no se inspeccionó, y las listas de descubrimiento usadas como índice ([VoltAgent/awesome-agent-skills](https://github.com/VoltAgent/awesome-agent-skills), 38.179 estrellas; [awesome-claude-code](https://github.com/hesreallyhim/awesome-claude-code), 60.214).

El catálogo deja una lección clara: **las estrellas no predicen la utilidad para este proyecto**. Las dos skills de diseño más votadas se descartan, mientras que piezas decisivas como las de Hookdeck (104 estrellas) o Resend (224) apenas tienen. Pesaron más el encaje exacto con el stack, que el autor sea el propio proveedor, la actividad reciente y la ausencia de código ejecutable. Este último criterio importa: varias skills populares instalan hooks o ejecutan scripts por su cuenta, como el hook de impeccable en cada edición ([hooks.json](https://github.com/pbakaus/impeccable/blob/main/plugin/hooks/hooks.json)). Con vuestros propios hooks de guardia ya en marcha, cualquier hook de terceros debe ser una decisión consciente y revisada.

## Una carpeta delgada arriba y exhaustiva abajo

La documentación oficial separa dos mundos. `CLAUDE.md` y las skills son texto que el modelo lee y decide seguir; los hooks (órdenes que Claude Code ejecuta automáticamente en momentos fijos) y las reglas de denegación los aplica la herramienta siempre. La página oficial lo dice así: `CLAUDE.md` es contexto, no configuración obligatoria, y para bloquear una acción pase lo que pase hay que usar un hook `PreToolUse` ([memoria de Claude Code](https://code.claude.com/docs/en/memory)). De ahí sale la arquitectura: poco texto siempre cargado, prohibiciones en configuración y el detalle en documentos que se abren bajo demanda.

Para el fichero raíz, la recomendación es usar **`AGENTS.md` como fuente única y un `CLAUDE.md` que lo importe** con la línea `@AGENTS.md` seguida de una sección breve solo para Claude. La documentación oficial describe exactamente ese patrón y advierte de que, si alguien del equipo trabaja en Windows, hay que usar la importación y no un enlace simbólico ([memoria, sección AGENTS.md](https://code.claude.com/docs/en/memory#agents-md)). Es también lo que hacen Sentry, Supabase, n8n y tldraw, cuyo `CLAUDE.md` contiene solo esa línea ([CLAUDE.md de Supabase](https://github.com/supabase/supabase/blob/master/CLAUDE.md)). El tamaño objetivo es de menos de 200 líneas por fichero, porque los ficheros largos consumen contexto y se obedecen peor, y las importaciones no ahorran contexto: lo importado se carga junto con el fichero que lo importa ([memoria](https://code.claude.com/docs/en/memory)). Un buen modelo de densidad es el `AGENTS.md` raíz de Supabase, de 72 líneas: una frase de stack, comandos, lista de ficheros generados que no se tocan a mano, cinco convenciones y un índice de skills ([AGENTS.md de Supabase](https://github.com/supabase/supabase/blob/master/AGENTS.md)).

### Árbol propuesto

Los nombres de carpetas de código son orientativos; los de `.claude/` y los ficheros raíz son los que Claude Code reconoce.

```text
start-uc3m/
├── AGENTS.md                      # fuente única de instrucciones (< 200 líneas)
├── CLAUDE.md                      # "@AGENTS.md" + sección corta solo para Claude
├── CLAUDE.local.md                # notas personales (en .gitignore)
├── CHANGELOG.md                   # formato Keep a Changelog, con "Unreleased" arriba
├── README.md                      # para personas: qué es y cómo arrancar
├── .mcp.json                      # servidores MCP compartidos (Astro Docs, Supabase)
├── skills-lock.json               # versiones fijadas si se usa `npx skills`
├── .claude/
│   ├── settings.json              # permisos, hooks y plugins del equipo (se versiona)
│   ├── settings.local.json        # ajustes personales (en .gitignore)
│   ├── hooks/
│   │   ├── guard.ps1              # el que ya tenéis
│   │   ├── proteger-ficheros.ps1  # bloquea .env y migraciones ya aplicadas
│   │   ├── comprobar-tipos.ps1    # impide terminar si falla `astro check`
│   │   └── aviso-docs.ps1         # avisa si cambia código y no cambia docs/
│   ├── rules/
│   │   ├── supabase.md            # paths: supabase/**
│   │   ├── funciones.md           # paths: endpoints y webhook
│   │   ├── astro-paginas.md       # paths: src/pages/**, src/layouts/**
│   │   ├── react-islas.md         # paths: src/components/**/*.tsx
│   │   └── pruebas.md             # paths: tests/**, supabase/tests/**
│   ├── skills/
│   │   ├── nueva-migracion/SKILL.md
│   │   ├── rls-checklist/SKILL.md
│   │   ├── cerrar-funcionalidad/SKILL.md
│   │   ├── desplegar/SKILL.md
│   │   ├── supabase-rls-policies/       # copiada de terceros, revisada
│   │   ├── webhook-handler-patterns/    # copiada de terceros, revisada
│   │   └── gdpr-compliant/              # copiada, con nota española propia
│   └── agents/
│       └── revisor.md             # subagente de solo lectura
├── docs/
│   ├── README.md                  # índice: una línea por documento
│   ├── producto/                  # vision.md, roadmap.md
│   ├── panel-modelo.md            # modelo de datos (ya existe; 15 tablas)
│   ├── arquitectura/              # rls-y-permisos.md, flujo-pago-acceso.md,
│   │                              # checkin-qr.md, datos-personales.md
│   ├── decisiones/                # 0001-titulo.md ... (un ADR por decisión)
│   ├── specs/
│   │   ├── _plantillas/           # spec.md, plan.md, tasks.md
│   │   ├── 001-auth-y-roles/      # spec.md, plan.md, tasks.md
│   │   ├── 002-perfil-socio/
│   │   └── archivo/               # funcionalidades terminadas
│   ├── guias/                     # desplegar.md, crear-migracion.md, relevo-equipo.md
│   └── estado/                    # PROGRESO.md, HANDOFF.md
├── supabase/
│   ├── migrations/
│   └── tests/                     # pruebas pgTAP de RLS
├── src/                           # Astro + React (prototipo de feat/panel-demo)
└── tests/                         # pruebas de extremo a extremo con Playwright
```

### Qué contiene cada fichero

| Fichero | Contenido | Regla de mantenimiento |
|---|---|---|
| `AGENTS.md` | Frase de stack; comandos exactos (instalar, probar un solo fichero, `astro check`, pruebas de base de datos); convenciones que no se deducen del código; trampas conocidas; el ciclo de trabajo en seis pasos; índice de `docs/` y de skills con su disparador | Añadir una línea solo cuando Claude se equivoque dos veces en lo mismo; borrar antes que añadir énfasis |
| `CLAUDE.md` | `@AGENTS.md` y una sección "Claude Code" (por ejemplo, usar modo plan en cambios de pagos y permisos; dónde escribir specs y planes) | Casi nunca cambia |
| `.claude/settings.json` | `permissions.deny` para `.env` y secretos, `ask` para `git push`, hooks, plugins activados | Se revisa en PR como cualquier código |
| `.claude/rules/*.md` | Un tema por fichero, con cabecera `paths:` para que solo cargue al tocar esa zona. Ejemplo en `supabase.md`: toda tabla con RLS, nunca `user_metadata` en políticas, una política por operación | Guías con excepciones; lo que no admite excepción va a un hook |
| `.claude/skills/*/SKILL.md` | Procedimientos de varios pasos. `desplegar` y `nueva-migracion` con `disable-model-invocation: true` para que solo los lance una persona | Cuerpo corto; material largo en ficheros de apoyo |
| `.claude/agents/revisor.md` | Subagente con herramientas `Read, Grep, Glob` que compara los cambios con la spec y solo informa de huecos de corrección | Uno basta al principio |
| `.mcp.json` | Servidores MCP (conectores a servicios externos) del equipo; secretos mediante `${VAR}`, nunca escritos | Solo servidores de confianza |
| `docs/README.md` | Índice de una línea por documento, para que el agente sepa qué abrir | Se actualiza al crear o archivar un documento |
| `docs/producto/` | Visión y hoja de ruta | Por hito |
| `docs/panel-modelo.md` y `docs/arquitectura/` | Referencia: modelo de datos, matriz de permisos por rol, flujo pago→acceso, check-in por QR, inventario de datos personales y plazos | Cada hecho vive en un solo sitio; el resto enlaza |
| `docs/decisiones/NNNN-titulo.md` | ADR (registro de una decisión): contexto, opciones, decisión y consecuencias, con estado y fecha | Inmutables: no se editan, se sustituyen con uno nuevo |
| `docs/specs/NNN-nombre/spec.md` | Qué y por qué: historias de usuario, criterios de aceptación comprobables, lo que queda fuera | Contrato de comportamiento, sin nombres de funciones |
| `docs/specs/NNN-nombre/plan.md` | Cómo: diseño, ficheros afectados, cambios de datos y RLS, riesgos | Solo las decisiones que quien implementa no puede tomar solo |
| `docs/specs/NNN-nombre/tasks.md` | Lista de tareas con casillas, rutas exactas, requisito al que responde y verificación | Se marca cada casilla al completarla |
| `docs/guias/` | Recetas: desplegar, crear una migración, incorporar a un nuevo miembro | Cuando cambie el procedimiento |
| `docs/estado/HANDOFF.md` | Foto corta para la siguiente sesión: objetivo, hecho, en curso, siguiente paso, dudas, comprobación que falla | Se sobrescribe al final de cada sesión |
| `docs/estado/PROGRESO.md` | Historial acumulado de lo terminado y lo pendiente | Solo se añade |
| `CHANGELOG.md` | Cambios para personas, por tipo (Añadido, Cambiado, Corregido, Seguridad) | Una entrada en "Unreleased" por tarea |

Los formatos no son inventados. El ADR mínimo es el de MADR ([plantilla MADR](https://github.com/adr/madr/tree/main/template)) con la regla de inmutabilidad de la colección de referencia ([ADR de Joel Parker Henderson](https://github.com/joelparkerhenderson/architecture-decision-record/blob/main/README.md)); vuestro `docs/web/decisions.md` actual se puede partir en un fichero por decisión. El trío spec, plan y tareas es el núcleo común de spec-kit y Kiro sin sus ficheros accesorios ([plantilla de spec-kit](https://github.com/github/spec-kit/blob/main/templates/spec-template.md)). El changelog sigue Keep a Changelog, que pide escribir para humanos y no volcar el historial de git ([Keep a Changelog](https://github.com/olivierlacan/keep-a-changelog/blob/main/source/en/1.1.0/index.html.haml)). La separación entre `HANDOFF.md` (se sobrescribe) y `PROGRESO.md` (se acumula) evita el fallo del patrón "banco de memoria", que obliga a leer todos los ficheros al empezar cada tarea ([memory bank de Cline](https://github.com/cline/prompts/blob/main/.clinerules/memory-bank.md)).

### Hooks y permisos en Windows

Vuestro `claude-settings.json` actual ya contiene lo esencial: un hook `PreToolUse` que lanza `guard.ps1` y una lista de denegaciones que protege la configuración, las claves SSH y el push forzado o directo a `main`. Sobre esa base faltan tres cosas. La primera es denegar la lectura de secretos del propio proyecto, como en el ejemplo oficial: `Read(./.env)`, `Read(./.env.*)` y `Read(./secrets/**)` ([buenas prácticas](https://code.claude.com/docs/en/best-practices)). La segunda es un hook `Stop` que impida a Claude dar el trabajo por terminado si falla la comprobación de tipos; la documentación indica que el código de salida 2 bloquea y que lo escrito en la salida de error vuelve a Claude ([guía de hooks](https://code.claude.com/docs/en/hooks-guide)). La tercera es un aviso cuando cambia código o una migración y no cambia `docs/` ni el changelog.

Los ejemplos oficiales están escritos en Bash con la utilidad `jq`. En Windows hay dos caminos: instalar Git Bash y `jq`, o escribir los hooks en PowerShell como ya hacéis. La guía oficial incluye un ejemplo con `powershell.exe -Command` y advierte de que, para ver todos los cambios de ficheros, el hook debe cubrir `Bash|PowerShell` y no solo `Bash` ([guía de hooks](https://code.claude.com/docs/en/hooks-guide)). Este boceto reutiliza la forma de invocación que ya os funciona; hay que probarlo antes de darlo por bueno, porque no se verificó cómo se expanden las variables de ruta en PowerShell.

```json
{
  "permissions": {
    "ask": ["Bash(git push *)"],
    "deny": ["Read(./.env)", "Read(./.env.*)", "Read(./secrets/**)"]
  },
  "hooks": {
    "PreToolUse": [
      { "matcher": "*", "hooks": [ { "type": "command", "timeout": 30,
        "command": "powershell.exe -NoProfile -ExecutionPolicy Bypass -File <RUTA-DEL-REPO>/.claude/hooks/guard.ps1" } ] }
    ],
    "Stop": [
      { "hooks": [ { "type": "command",
        "command": "powershell.exe -NoProfile -ExecutionPolicy Bypass -File <RUTA-DEL-REPO>/.claude/hooks/comprobar-tipos.ps1" } ] }
    ]
  }
}
```

El script `comprobar-tipos.ps1` ejecutaría `npx astro check` y, si falla, escribiría el resultado en la salida de error y terminaría con código 2. Las denegaciones actuales se conservan y se suman a estas. Conviene mantener corto el conjunto obligatorio: la documentación recuerda que cada hook se dispara alguna vez cuando no debe y alguien tiene que mantenerlo, y que una preferencia con excepciones pertenece al texto, no a un hook ([buenas prácticas](https://code.claude.com/docs/en/best-practices)).

## Seis pasos por funcionalidad, con la documentación dentro de cada tarea

Antes de la primera funcionalidad hace falta una **fase de cimientos** que se hace una sola vez: estructura del proyecto, migraciones de las 15 tablas a partir de `panel-modelo.md`, autenticación y roles, el armazón visual tomado del prototipo de `feat/panel-demo` y la integración continua. spec-kit la llama fase fundacional y establece que ninguna historia de usuario empieza hasta que termina ([plantilla de tareas de spec-kit](https://github.com/github/spec-kit/blob/main/templates/tasks-template.md)). Después, cada parte del panel (perfil, eventos, cuotas, check-in, administración) recorre el mismo ciclo como rebanada vertical, con su carpeta numerada en `docs/specs/`.

| Paso | Qué hace Claude Code | Skills que actúan | Qué queda escrito | Quién decide |
|---|---|---|---|---|
| 1. Especificar | Pregunta hasta entender la necesidad y redacta el comportamiento esperado | `superpowers:brainstorming` | `spec.md` con criterios de aceptación y lo que queda fuera | La persona responsable aprueba |
| 2. Planificar | Decide diseño, ficheros, cambios de datos y permisos | `superpowers:writing-plans`, skills de Supabase, `stripe-best-practices` si toca pagos | `plan.md`; un ADR si hay decisión de arquitectura | La persona responsable aprueba |
| 3. Trocear | Convierte el plan en tareas pequeñas y ordenadas | `superpowers:writing-plans` | `tasks.md` | Revisión rápida |
| 4. Implementar | Rama nueva; por cada tarea, prueba que falla, código mínimo, prueba que pasa, commit | `superpowers:test-driven-development`, `supabase-rls-policies`, `webhook-handler-patterns`, reglas por ruta | Código, pruebas, casillas marcadas | Claude, tarea a tarea |
| 5. Verificar | Ejecuta las comprobaciones y repasa los criterios uno a uno | `superpowers:verification-before-completion`, playwright-cli, skills de diseño y accesibilidad, `security-review` | Evidencia de cada comprobación | Claude aporta pruebas; la persona valida |
| 6. Documentar y cerrar | Actualiza referencia, changelog y estado; abre el PR; archiva la spec | `documentation-and-adrs`, `pr-writer`, `commit-commands`, pr-review-toolkit | `CHANGELOG.md`, `PROGRESO.md`, `HANDOFF.md`, PR | Revisión humana del PR |

Los dos primeros pasos son los que más rinden. Una línea mala en un plan produce cientos de líneas malas de código, y una persona puede leer 200 líneas de plan pero no 2.000 de código al día ([ensayo de HumanLayer](https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/ace-fca.md)). Por eso la revisión humana se concentra en la spec y el plan. Superpowers guarda por defecto sus diseños y planes en `docs/superpowers/` con fecha, pero admite que las preferencias del usuario cambien la ubicación ([skill writing-plans](https://github.com/obra/superpowers/blob/main/skills/writing-plans/SKILL.md)); una línea en `CLAUDE.md` basta para dirigirlos a `docs/specs/NNN-nombre/`.

Los criterios de aceptación deben poder convertirse en una prueba. Sirven dos estilos equivalentes: "CUANDO ocurre X, EL sistema DEBE hacer Y", que es el formato EARS de Kiro e incluye los casos de error ([ejemplo de Kiro](https://github.com/kirodotdev/Kiro/blob/main/.kiro/specs/github-issue-automation/requirements.md)), o escenarios "Dado, Cuando, Entonces". No se halló evidencia medida de que uno funcione mejor que otro. Para las tareas, las fuentes coinciden en la forma: una tarea es la unidad más pequeña que lleva su propio ciclo de prueba y termina en algo comprobable por separado; nombra los ficheros exactos; y su verificación es la orden a ejecutar y la salida que significa que pasó ([skill writing-plans](https://github.com/obra/superpowers/blob/main/skills/writing-plans/SKILL.md)). Una tarea del panel quedaría así:

```markdown
### T012 [US2] Página de perfil del socio
**Requisitos:** FR-004, FR-005 (spec.md)
**Archivos:** crear `src/pages/panel/perfil.astro` y `src/components/panel/PerfilForm.tsx`;
crear migración `supabase/migrations/<fecha>_perfil_rls.sql`; pruebas en
`supabase/tests/perfil_rls.sql` y `tests/perfil.spec.ts`
**Depende de:** T004 (autenticación), T007 (tabla de socios)
- [ ] Escribir la prueba que falla: un socio solo ve y edita su propio perfil
- [ ] Implementar lo mínimo para que pase
- [ ] Verificar: pruebas de base de datos y de navegador en verde; build sin errores
- [ ] Verificar permisos: como socio B no se accede al perfil de A; repetir como junta y como admin
- [ ] Actualizar la referencia afectada, `CHANGELOG.md` (Unreleased) y `PROGRESO.md`; commit
**Hecho cuando:** criterios 2.1 a 2.4 de spec.md comprobados uno a uno
```

La última casilla es la respuesta a la exigencia de documentación exhaustiva y al día. OpenSpec lo formula como regla: las pruebas y la documentación de cada grupo de trabajo se entregan dentro de ese grupo, no en una tanda final de puesta al día ([conceptos de OpenSpec](https://github.com/Fission-AI/OpenSpec/blob/main/docs/concepts.md)). Tres mecanismos lo refuerzan, de menor a mayor firmeza: la casilla en cada tarea y en la plantilla de PR; el hook de aviso cuando cambia código sin cambiar documentación; y comprobaciones en la integración continua, como regenerar los tipos de Supabase y fallar si difieren. Este último escalón es una propuesta propia: no se encontró ninguna acción ya hecha y reconocida que lo imponga. Al cerrar una funcionalidad, su comportamiento final se incorpora a la referencia, se anota en el changelog, se escribe un ADR si algo se desvió del plan y la carpeta pasa a `docs/specs/archivo/`, de modo que el conjunto activo que el agente recorre siga siendo pequeño.

La verificación tiene una particularidad con Supabase: que las pruebas de interfaz pasen no demuestra que los permisos sean correctos. Superpowers exige evidencia fresca antes de afirmar que algo está hecho, y advierte de que "requisitos cumplidos" pide una lista comprobada línea a línea, no solo pruebas en verde ([verification-before-completion](https://github.com/obra/superpowers/blob/main/skills/verification-before-completion/SKILL.md)). Aplicado aquí, cada funcionalidad que toque datos debe incluir una comprobación por rol y pasar los asesores de seguridad de Supabase antes del commit, como pide su skill oficial ([skill supabase](https://github.com/supabase/agent-skills/blob/main/skills/supabase/SKILL.md)).

Entre sesiones, el relevo se hace con `HANDOFF.md`: al terminar se escribe el objetivo, el enfoque, lo hecho y el fallo en curso, y la sesión siguiente empieza leyéndolo junto al `tasks.md` activo. Conviene usar `/clear` entre tareas no relacionadas, y ejecutar `/doctor prompt-audit` en cada hito para detectar instrucciones obsoletas, referencias a ficheros que ya no existen y contradicciones entre ficheros ([memoria](https://code.claude.com/docs/en/memory)).

## Lo que esta investigación no pudo comprobar

No hubo búsqueda web general. La evidencia procede de tres fuentes: clones superficiales de repositorios públicos de GitHub leídos el 17-12-2026, la API de GitHub para estrellas y fecha del último push, y dos páginas oficiales de Claude Code leídas en vivo (memoria y guía de hooks). El resto de páginas oficiales citadas (buenas prácticas, visión general de extensiones, ajustes, skills, subagentes y MCP) se leyeron a través de una réplica de terceros sincronizada ese mismo día; donde difería de las páginas en vivo se dio prioridad a estas. Hay un matiz entre ambas: la página en vivo admite la estructura del proyecto entre los hechos que caben en `CLAUDE.md`, mientras que la de buenas prácticas desaconseja describir arquitectura que Claude puede leer del código. La lectura coherente es anotar solo lo que no se deduce del repositorio.

Nada se instaló ni se ejecutó, así que los veredictos descansan en la lectura de los ficheros `SKILL.md` y en la reputación del autor, no en pruebas sobre vuestro proyecto. Los scripts de las skills se contaron pero no se auditaron línea a línea, y no se consultaron avisos de seguridad ni incidencias de ningún repositorio. No se pudieron leer los contadores de instalaciones de skills.sh. Las estrellas de los repositorios marcados "n/v" no se verificaron. Los plugins locales (vectorlab, ui-design-review, design, audit-suite) se valoraron por su descripción, sin leer su contenido completo, y no se comparó la versión instalada de Superpowers con la 7.1.0. No se encontró ningún ejemplo público verificado de una aplicación Astro + Supabase con una configuración de agentes madura, ni un estudio que mida la obediencia frente a la longitud del fichero de instrucciones: las 200 líneas son el objetivo que declara Anthropic. Las fechas de "último push" de la API incluyen cualquier rama; en supabase/agent-skills la rama principal del clon era del 02-10-2026.

## Conclusión

La petición hablaba de entre 50 y 100 skills, pero el hallazgo de fondo es que la calidad del resultado depende menos del número de skills que de tres decisiones de diseño: un solo método (Superpowers), un solo responsable por momento de revisión y un conjunto obligatorio pequeño aplicado por la herramienta. Las 25 fichas que se adoptan llenan huecos concretos; las 35 descartadas habrían añadido ruido, consejos contradictorios o código de terceros ejecutándose sin control. Lo que ninguna skill pública resuelve (la sesión de Supabase en Astro, los CV en almacenamiento privado, el check-in por QR y la adaptación a la normativa española de protección de datos) es justo lo que diferencia a vuestro panel, y merece skills propias y cortas.

El paso siguiente más útil no es instalar, sino probar: una semana con una funcionalidad real, por ejemplo el perfil del socio, recorriendo los seis pasos con las piezas de las fases 0 y 1. Esa prueba dirá si las skills se pisan al activarse, si los hooks en PowerShell se comportan como se espera y cuánta ceremonia tolera el equipo. Antes de añadir cualquier skill de terceros, pasadla por `skill-scanner` y fijad su versión; y cada vez que el equipo rote, el nuevo miembro debería poder reconstruir el entorno con el repositorio, `settings.json` y `skills-lock.json`, sin depender de la memoria de nadie.
