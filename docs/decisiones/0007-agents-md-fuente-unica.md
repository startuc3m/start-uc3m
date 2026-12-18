# 0007 · AGENTS.md como fuente única de instrucciones

- **Estado:** aceptada
- **Fecha:** 17/12/2026

## Contexto
Las instrucciones para agentes pueden vivir en `CLAUDE.md`, en `AGENTS.md` (estándar abierto que leen otras herramientas) o en ambos.

## Decisión
Las instrucciones se escriben en `AGENTS.md`, por debajo de 200 líneas. `CLAUDE.md` solo lo importa con `@AGENTS.md` y añade una sección corta propia de Claude Code. Lo que no admite excepción va en permisos o hooks, no en texto.

## Consecuencias
- Cualquier herramienta lee las mismas reglas.
- El import funciona en Windows; un enlace simbólico no siempre.
- El detalle vive en `docs/` y en `.claude/rules/`, que solo se cargan cuando hacen falta.
