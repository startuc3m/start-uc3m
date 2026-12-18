# Documentación

Índice de una línea por documento. Si creas, mueves o archivas uno, actualiza esta página.

## Producto
- `producto/vision.md`: para quién es el panel y qué tiene que conseguir.
- `producto/roadmap.md`: orden de las funcionalidades y estado de cada una.

## Referencia
- `panel-modelo.md`: las 15 tablas, sus campos, los flujos (pago → acceso, check-in por QR) y qué puede hacer cada rol.

## Decisiones
- `decisiones/`: un fichero por decisión (ADR). No se editan: si una decisión cambia, se escribe otra que la sustituye. La lista está en `decisiones/README.md`.

## Trabajo en curso
- `specs/NNN-nombre/`: una carpeta por funcionalidad, con `spec.md`, `plan.md` y `tasks.md`.
- `specs/_plantillas/`: las plantillas de esos tres ficheros.
- `specs/archivo/`: funcionalidades terminadas.
- `estado/HANDOFF.md`: dónde lo dejó la última sesión. Se sobrescribe.
- `estado/PROGRESO.md`: historial de lo terminado. Solo se añade.

## Guías
- `guias/como-trabajamos.md`: los seis pasos por funcionalidad y cómo se mantiene al día la documentación.
- `guias/datos-de-ejemplo.md`: qué trae `supabase/seed.sql`, con qué cuentas probar cada caso y cómo ponerles contraseña.

## Investigación
- `investigacion/skills-y-estructura.md`: informe del 17/12/2026 con las 99 skills revisadas y el porqué de esta estructura.

En la raíz: `AGENTS.md` (reglas para agentes), `SKILLS.md` (skills y plugins) y `CHANGELOG.md` (cambios).

---

# Documentación heredada del repo (web pública)

Los ficheros numerados (`01-empezar.md` a `11-problemas.md`), `decisiones.md`, `socios.md`, `panel-contrato.md`, `startcamp-perfil.md` y la carpeta `web/` vienen de la rama original y describen la web pública y el sistema de pago. Ojo: `panel-contrato.md` describe el sistema antiguo de asistencia; lo vigente para el panel es `panel-modelo.md`. Las decisiones del panel están en `decisiones/`; `decisiones.md` es el registro de la web.

Su índice original:

## Documentación de la web de Start UC3M

Todo lo que hace falta para entender, cambiar y mantener [startuc3m.es](https://www.startuc3m.es). Está escrita para el equipo de IT de ahora y para quien entre después: si algo no está aquí, es un fallo de la documentación, así que añádelo.

## Por dónde empezar

| Si eres… | Lee primero |
|---|---|
| **Nuevo en IT** y quieres arrancar la web | [01 · Empezar](01-empezar.md) → [10 · Cómo trabajamos](10-como-trabajamos.md) |
| De otro departamento y quieres **cambiar un texto, un evento o una foto** | [04 · Contenido](04-contenido.md) |
| Quien va a tocar **pagos de socios** | [socios.md](socios.md) (y no toques nada sin leerlo entero) |
| Quien va a **desplegar** o algo se ha roto en producción | [08 · Despliegue](08-despliegue.md) → [11 · Problemas frecuentes](11-problemas.md) |

## Índice

| # | Documento | De qué va |
|---|---|---|
| 01 | [Empezar](01-empezar.md) | Requisitos, instalar, arrancar en local, accesos que necesitas y tu primer cambio |
| 02 | [Arquitectura](02-arquitectura.md) | Cómo está montada la web: Astro estático + funciones de Vercel, y cómo encaja todo |
| 03 | [Mapa del repo](03-mapa-del-repo.md) | Qué hay en cada carpeta y en cada archivo importante |
| 04 | [Contenido](04-contenido.md) | Cómo añadir y cambiar eventos, posts, episodios, equipo, fotos y textos |
| 05 | [Diseño](05-diseno.md) | Brand kit, colores, tipografías, componentes, animaciones y accesibilidad |
| 06 | [Start Camp](06-start-camp.md) | Ficha, lanyard, banner, barra y cuenta atrás; qué hacer cuando acabe |
| 07 | [Formularios](07-formularios.md) | Contacto y patrocinio (Resend), y qué pasa con "Únete" |
| — | [Socios](socios.md) | Alta y pago de socios: Stripe, Neon, Resend y Notion |
| — | [Start Skills](12-start-skills.md) | Programa de liderazgo (5 bloques): sincronización con Notion, fotos y checklist de RRHH |
| 08 | [Despliegue](08-despliegue.md) | Vercel, entornos, variables, dominios, analítica y cómo volver atrás |
| 09 | [Calidad](09-calidad.md) | Tests, CI, checklist de QA, Lighthouse y enlaces rotos |
| 10 | [Cómo trabajamos](10-como-trabajamos.md) | Ramas, commits, PRs, issues, etiquetas y reglas de Start |
| 11 | [Problemas frecuentes](11-problemas.md) | Errores que ya nos han pasado y cómo se arreglan |
| — | [Decisiones](decisiones.md) | Registro de decisiones técnicas y de producto, con fecha y porqué |
| — | [Investigación inicial](web/research.md) | Análisis de la web anterior antes de la migración (histórico) |

## Reglas que no se negocian

1. **No se publica nada que no esté confirmado**: cifras, eventos, premios, promesas a empresas. Si no está confirmado, va con `draft: true` o no va.
2. **Los datos del Notion de Start son de solo lectura**, y nunca se publican correos ni teléfonos de miembros.
3. **`main` es producción.** Todo entra por PR y lo revisa Alejandro Ausina (responsable de IT).
4. **Nada que toque `api/` o `db/` se mergea sin probarlo con Stripe en modo test.**

## Mantener esta documentación

- Si cambias cómo funciona algo, cambia su documento **en el mismo PR**.
- Si tomas una decisión que no es obvia mirando el código, apúntala en [decisiones.md](decisiones.md).
- Si arreglas un error que te ha costado encontrar, añádelo a [11 · Problemas frecuentes](11-problemas.md).
