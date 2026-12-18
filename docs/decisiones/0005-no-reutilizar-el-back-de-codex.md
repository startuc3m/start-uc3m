# 0005 · No se reutiliza el back de la rama codex/panel-socios

- **Estado:** aceptada
- **Fecha:** 17/12/2026

## Contexto
La rama `codex/panel-socios` tiene un back en Supabase con tablas `panel_*`, invitaciones por lotes y permisos por sección.

## Decisión
Se parte del modelo de 15 tablas de `docs/panel-modelo.md`. El back de esa rama no se usa.

## Consecuencias
- Un único modelo de datos, pensado para eventos, QR y puntos.
- Se pierde el trabajo ya hecho de invitaciones y auditoría, que el acceso automático hace innecesario.
