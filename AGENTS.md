# Panel de socios · Start UC3M

Área privada para los socios de Start UC3M: perfil y carné con QR, eventos con check-in por QR y puntos, oportunidades (ofertas) y comunidad. Astro + React en Vercel; Supabase (Postgres, Auth, Storage) como back. El pago de la cuota vive en otro sistema (Neon + Stripe) y solo avisa a Supabase.

## Estado

El proyecto está en fase de cimientos. Antes de tocar nada, lee `docs/estado/HANDOFF.md` (dónde lo dejó la sesión anterior) y, si existe, el `tasks.md` de la funcionalidad activa.

## Comandos

Si alguno cambia, se corrige aquí en el mismo commit.

- Instalar: `npm install`
- Desarrollo: `npm run dev` (http://localhost:4321)
- Tests: `npm test` · un solo fichero: `npx vitest run ruta/al/fichero.test.js`
- Build: `npm run build`

## Reglas que no se deducen del código

- **Dos niveles de permisos.** `users.role` solo vale `socio` o `junta`. `users.title` (socio, starter, responsable, junta) es una etiqueta visible y nunca decide un permiso. Starter cuenta como socio; responsable, como junta.
- **Los permisos se comprueban en la base de datos** (RLS y funciones), nunca solo en el front. Toda tabla nueva lleva RLS activado en la misma migración.
- **Los puntos solo se ganan escaneando el QR del evento.** No hay botón «Asistió», lista de apuntados ni penalización por no ir.
- **Las ofertas enlazan fuera.** Se solicitan en su `apply_url`. Nadie ve quién marcó «me interesa»; el panel no gestiona candidatos.
- **Datos del perfil.** El CV es opcional y lo ven los demás socios con acceso. El teléfono y el correo solo los ven su dueño y la Junta; nunca salen en el directorio.
- **Acceso automático al pagar.** Entra quien tiene una `memberships` pagada y sin caducar. No hay invitaciones ni lista de correos autorizados.
- **El sistema de pago no se toca.** Neon, Stripe, Resend y Notion siguen como están; el único cambio permitido es el aviso del webhook a Supabase.
- **Proyecto de Supabase propio.** Nunca se usan las credenciales ni el proyecto del Start Camp.
- **Claves.** La clave secreta de Supabase solo va en variables de servidor (`PANEL_*`). Al navegador solo llegan las `PUBLIC_PANEL_*`.
- **Migraciones.** Una migración aplicada no se edita: se corrige con otra nueva.
- **Idioma.** Interfaz, documentación y mensajes de commit en castellano. Tablas y columnas en inglés, como en `docs/panel-modelo.md`.

## Cómo se trabaja

Cada funcionalidad sigue seis pasos y deja rastro en `docs/specs/NNN-nombre/`. El detalle está en `docs/guias/como-trabajamos.md`.

1. **Especificar** → `spec.md`. La persona responsable lo aprueba antes de seguir.
2. **Planificar** → `plan.md`. Se aprueba antes de seguir. Si hay una decisión de arquitectura, se escribe un ADR en `docs/decisiones/`.
3. **Trocear** → `tasks.md`, con tareas pequeñas y comprobables.
4. **Implementar** en una rama propia, tarea a tarea: prueba que falla, código mínimo, prueba que pasa, commit.
5. **Verificar** con evidencia: tests, build y, si toca datos, una comprobación por rol (socio, junta y sin sesión).
6. **Documentar y cerrar**: actualizar la referencia afectada, `CHANGELOG.md`, `docs/estado/PROGRESO.md` y `docs/estado/HANDOFF.md`; abrir PR.

Nunca se hace commit directo en `main`. No se da una tarea por terminada sin haber ejecutado su verificación en esa misma sesión.

## Dónde está cada cosa

| Necesitas | Abre |
|---|---|
| Índice de la documentación | `docs/README.md` |
| Tablas, campos, flujos y permisos | `docs/panel-modelo.md` |
| Por qué se decidió algo | `docs/decisiones/` |
| Qué va antes y qué después | `docs/producto/roadmap.md` |
| Qué skills usa el proyecto y cuándo | `SKILLS.md` |
| Plantillas de spec, plan y tareas | `docs/specs/_plantillas/` |

## Skills que actúan en cada paso

- Especificar y planificar: `superpowers:brainstorming`, `superpowers:writing-plans`.
- Base de datos: `supabase`, `supabase-postgres-best-practices`, `supabase-rls-policies`.
- Webhook de Stripe: `stripe-best-practices`, `webhook-handler-patterns`, `stripe-webhooks`.
- Datos personales: `gdpr-compliant`.
- Implementar y verificar: `superpowers:test-driven-development`, `superpowers:verification-before-completion`.

El inventario completo, con las fases de instalación, está en `SKILLS.md`.
