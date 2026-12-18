# Cómo trabajamos

Cada funcionalidad del panel recorre los mismos seis pasos y deja su rastro en `docs/specs/NNN-nombre/`. La persona responsable revisa sobre todo los pasos 1 y 2: un error en la spec o en el plan cuesta cientos de líneas de código después.

## Los seis pasos

| Paso | Qué se hace | Qué queda escrito | Quién decide |
|---|---|---|---|
| 1. Especificar | Claude pregunta hasta entender la necesidad y redacta el comportamiento esperado | `spec.md` | La persona responsable aprueba |
| 2. Planificar | Diseño, ficheros, cambios de datos y permisos | `plan.md`, y un ADR si hay decisión de arquitectura | La persona responsable aprueba |
| 3. Trocear | El plan se convierte en tareas pequeñas y ordenadas | `tasks.md` | Revisión rápida |
| 4. Implementar | Rama nueva. Por cada tarea: prueba que falla, código mínimo, prueba que pasa, commit | Código, pruebas, casillas marcadas | Claude, tarea a tarea |
| 5. Verificar | Se ejecutan las comprobaciones y se repasan los criterios uno a uno | La evidencia de cada comprobación | Claude aporta pruebas; la persona valida |
| 6. Documentar y cerrar | Referencia, registro de cambios y estado al día; PR; la spec pasa a `archivo/` | `CHANGELOG.md`, `PROGRESO.md`, `HANDOFF.md`, PR | Revisión humana del PR |

## Cómo empezar una funcionalidad

1. Mira en `docs/producto/roadmap.md` cuál toca.
2. Crea `docs/specs/NNN-nombre/` copiando las tres plantillas de `docs/specs/_plantillas/`.
3. Pide a Claude Code que empiece por la spec, por ejemplo: «Vamos a especificar la funcionalidad 002 (perfil y carné). Usa brainstorming y escribe `docs/specs/002-perfil-y-carne/spec.md`».
4. No pases al plan hasta haber aprobado la spec, ni al código hasta haber aprobado el plan.

## Cómo se mantiene al día la documentación

- **Dentro de cada tarea.** La última casilla de toda tarea es actualizar la referencia afectada, `CHANGELOG.md` y `PROGRESO.md`. No hay una tanda final de «poner al día la documentación».
- **Cada dato, en un solo sitio.** El modelo de datos vive en `docs/panel-modelo.md`; el resto enlaza. Si una migración lo cambia, se cambia en el mismo commit.
- **Las decisiones, en `docs/decisiones/`.** Si durante el trabajo se decide algo que no estaba en el plan, se escribe un ADR.
- **Al acabar la sesión.** Se sobrescribe `docs/estado/HANDOFF.md` con el objetivo, lo hecho, lo que está a medias, el siguiente paso y las dudas.
- **Al cerrar la funcionalidad.** Su carpeta pasa a `docs/specs/archivo/` y se actualiza el estado en el roadmap.

## Verificar permisos

Que los tests de interfaz pasen no demuestra que los permisos sean correctos. Toda funcionalidad que toque datos se comprueba tres veces: como socio, como junta y sin sesión. Ocultar un botón no cuenta.

## Entre sesiones

- Empieza leyendo `docs/estado/HANDOFF.md` y el `tasks.md` activo.
- Usa `/clear` entre tareas que no tienen que ver entre sí.
- En cada hito, ejecuta `/doctor` para detectar instrucciones obsoletas o contradictorias.
