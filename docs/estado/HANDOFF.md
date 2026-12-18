# Relevo

Foto de dónde está el trabajo. Se sobrescribe al final de cada sesión.

- **Fecha:** 17/12/2026
- **Objetivo actual:** dejar el proyecto listo para empezar los cimientos (funcionalidad 000).

## Hecho
- Estructura base de la carpeta, reglas, plantillas y decisiones.
- Fase 0 de skills instalada.

## A medias
- Nada.

## Siguiente paso
0. Colocar la configuración de `_configuracion-pendiente/` en `.claude/` y `.mcp.json` siguiendo su `LEEME.md`, y borrar esa carpeta.
1. El código de `feat/panel-demo` ya está copiado (commit `e9fe90f`). Falta `git init`, primer commit y `npm install`; comprobar que `npm test` y `npm run build` pasan.
2. Aplicar `docs/estado/parches/2026-12-17-demo-revision.patch` sobre el código copiado (`git apply` desde la raíz, después del primer commit). Lleva todos los cambios de la demo: QR en el carné, check-in por QR, cargos socio/Junta, accesibilidad, ofertas con enlace para aplicar (sin «Interesados»), CV visible para socios, correo nunca visible, zonas táctiles de 44 px, mapa a 320 px y escritorio. Con él, `api.test.js` pasa 19 de 19.
3. Supabase: proyecto «Panel de socios» (ref `xhjepyqmuxvqnqdsknmj`, organización «EstrellaTP») con las 15 tablas los permisos y el almacenamiento aplicados (7 migraciones). También están cargados los datos de ejemplo (`supabase/seed.sql`, ver `docs/guias/datos-de-ejemplo.md`). Falta: guía de migración, activar en Auth la protección contra contraseñas filtradas y conectar el front. Vercel queda aparcado: se trabaja en localhost.
4. Especificar la funcionalidad 000 (cimientos) en `docs/specs/000-cimientos/`.

## Dudas abiertas
- `whatsapp_migration` tiene teléfonos reales en un proyecto de desarrollo personal; Supabase no figura aún entre los proveedores de la política de privacidad de Start. Pendiente de que lo valore Legal.
- Falta que el webhook de alta lea la etiqueta de `whatsapp_migration` al crear la cuenta, y marcar quiénes son responsables.
- Cuándo y cómo se migran Supabase y Vercel a cuentas de Start (ahora están en cuentas personales).
- Si los puntos se reinician cada curso.

## Comprobaciones que fallan
- Sin comprobar: aún no se ha ejecutado `npm install`, `npm test` ni `npm run build` en esta carpeta.
