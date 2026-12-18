# 0006 · Superpowers como único método y specs en docs/specs

- **Estado:** aceptada
- **Fecha:** 17/12/2026

## Contexto
Hay varios marcos para trabajar con agentes (spec-kit, BMAD, OpenSpec, Superpowers). Todos usan las mismas piezas: reglas, especificación, plan y lista de tareas.

## Decisión
Se usa Superpowers como único método. No se instalan otros marcos encima. Sus diseños y planes se guardan en `docs/specs/NNN-nombre/` como `spec.md`, `plan.md` y `tasks.md`.

## Consecuencias
- Un solo flujo que aprender y mantener.
- Los formatos son nuestros y sencillos; no dependen de las órdenes de otra herramienta.
