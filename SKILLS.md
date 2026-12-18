# Skills y plugins del proyecto

Inventario de lo que usa este proyecto, para qué sirve y cómo se instala. Si añades o quitas algo, actualiza esta página en el mismo commit.

No es un fichero que lea Claude Code para cargar skills: cada skill se descubre sola por su `SKILL.md`. Esto es para que el equipo tenga el mismo entorno.

La justificación de cada elección está en `docs/investigacion/skills-y-estructura.md`.

## Cómo se instala cada tipo

- **Plugin**: dentro de Claude Code, `/plugin install <nombre>@<catálogo>`. Hay que reiniciar Claude Code después. Se guarda en tu usuario, no en el repo.
- **Skill con `npx skills`**: en la terminal, dentro de esta carpeta. Fija versiones en `skills-lock.json`, que sí se sube al repo.
- **Skill copiada**: ya está en `.claude/skills/` y viaja con el repo. No hay que instalar nada.

## Fase 0 · Antes de programar

| Pieza | Para qué | Instalación | Estado |
|---|---|---|---|
| superpowers | Método de trabajo: idear, planificar, test primero, verificar | `/plugin install superpowers@claude-plugins-official` | Instalado |
| security-guidance | Avisos de seguridad y detección de claves al editar y al hacer commit | `/plugin install security-guidance@claude-plugins-official` | Instalado |
| commit-commands | `/commit` y `/commit-push-pr` | `/plugin install commit-commands@claude-plugins-official` | Instalado |
| typescript-lsp | Navegación con tipos | `/plugin install typescript-lsp@claude-plugins-official` | Instalado |
| sentry-skills | `skill-scanner` (revisar skills de terceros), `security-review`, `pr-writer` | `claude plugin marketplace add getsentry/skills` y `claude plugin install sentry-skills@sentry-skills` | Instalado |
| Astro Docs (MCP) | Documentación oficial de Astro para el agente | Ya declarado en `.mcp.json` | Listo |
| supabase, supabase-postgres-best-practices | Guía oficial de Supabase y Postgres | Plugin `supabase` | Instalado |
| vercel | Despliegue, variables de entorno, funciones | Plugin `vercel` | Instalado |

## Fase 1 · Back

| Pieza | Para qué | Instalación | Estado |
|---|---|---|---|
| stripe (`stripe-best-practices`, `stripe-docs`) | Webhook y claves de Stripe | `/plugin install stripe@claude-plugins-official` | Instalado |
| supabase-rls-policies | Escribir políticas RLS y probarlas como varios usuarios | Copiada en `.claude/skills/` | Listo |
| webhook-handler-patterns | Idempotencia, orden y reintentos en webhooks | Copiada en `.claude/skills/` | Listo |
| stripe-webhooks | Verificación de firma del webhook de Stripe | Copiada en `.claude/skills/` | Listo |
| gdpr-compliant | Privacidad desde el diseño (RGPD) | Copiada en `.claude/skills/` | Listo |
| resend, react-email, email-best-practices | Correos y plantillas | `npx skills add resend/resend-skills` | Pendiente |

## Fase 2 · Interfaz y tests

| Pieza | Para qué | Instalación | Estado |
|---|---|---|---|
| playwright-cli | Tests en navegador y capturas | `npm install -g @playwright/cli@latest` y `playwright-cli install --skills` | Pendiente |
| Skills de Emil Kowalski | Móvil, gestos, saltos de maquetación, animación | `/plugin marketplace add emilkowalski/skills` | Pendiente |
| interface-review, viewport-audit, better-accessibility, state-machine | Revisión de interfaz y accesibilidad (WCAG 2.2) | `npx skills add jakubkrehel/skills --skill <nombre>` | Pendiente |
| accessibility, core-web-vitals | Accesibilidad y rendimiento | `npx skills add addyosmani/web-quality-skills --skill <nombre>` | Pendiente |
| chrome-devtools-mcp | Medir accesibilidad y depurar cookies de sesión en página real | `/plugin marketplace add ChromeDevTools/chrome-devtools-mcp` y `/plugin install chrome-devtools-mcp@chrome-devtools-plugins` | Pendiente |
| web-design-guidelines | Reglas de interfaz de Vercel | `npx skills add vercel-labs/agent-skills --skill web-design-guidelines -a claude-code` | Pendiente |

## Fase 3 · PR y lanzamiento

| Pieza | Para qué | Instalación | Estado |
|---|---|---|---|
| pr-review-toolkit | Revisión de PR | `/plugin install pr-review-toolkit@claude-plugins-official` | Pendiente |
| documentation-and-adrs | Decisiones y documentación desfasada | `npx skills add addyosmani/agent-skills --skill documentation-and-adrs` | Pendiente |
| claude-security | Un escaneo a fondo antes de lanzar | `/plugin install claude-security@claude-plugins-official` | Pendiente |

Los nombres de `pr-review-toolkit` y `claude-security`, y la opción `--skill` en los repos de Jakub Krehel y Addy Osmani, siguen el patrón general y no se han comprobado uno a uno. Si un comando falla, busca el nombre en `/plugin`.

## Skills propias por escribir

Ninguna skill pública cubre esto. Se escriben con `skill-creator` cuando llegue su funcionalidad:

- Sesión de Supabase Auth en Astro (servidor y cliente).
- CV privados en Storage con URL firmada.
- Check-in por QR del evento.
- Protección de datos en España (AEPD), como complemento de `gdpr-compliant`.

## Reglas

- Un solo método de trabajo: Superpowers. No se instalan spec-kit, BMAD ni `feature-dev` encima.
- Un revisor por momento: Superpowers al acabar cada tarea, `pr-review-toolkit` en el PR, auditoría completa solo en hitos.
- Antes de añadir una skill de terceros, se revisa con `skill-scanner` y se copia solo su carpeta, nunca una colección entera.
- Las skills copiadas llevan un `ORIGEN.md` con el repo, el commit y la licencia.
