# 0003 · Dos roles de permisos y una etiqueta visible

- **Estado:** aceptada
- **Fecha:** 17/12/2026

## Contexto
El prototipo distinguía socio, starter, responsable, IT autorizado y Junta, con campos `kind`, `position` y `manage_users`. En la práctica solo hay dos niveles de permisos.

## Decisión
`users.role` vale `socio` o `junta` y es lo único que decide permisos. `users.title` (socio, starter, responsable, junta) es la etiqueta que se muestra. Starter cuenta como socio; responsable, como junta. `department` es informativo.

## Consecuencias
- Las reglas de acceso son simples de escribir y de probar.
- No existe un permiso intermedio (por ejemplo, solo Eventos). Si hiciera falta, requiere una decisión nueva.
