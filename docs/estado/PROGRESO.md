# Progreso

Historial de lo terminado. Solo se añade, lo más reciente arriba.

## 17/12/2026 · Preparación
- Cerrado el modelo de datos de 15 tablas (`docs/panel-modelo.md`).
- Revisado el prototipo del front y aplicados 12 arreglos en una demo aparte: QR en el carné, puntos por QR del evento, cargos socio/Junta y accesibilidad. Esos cambios no están todavía en ninguna rama del repo.
- Investigadas 99 skills y la estructura de trabajo (`docs/investigacion/skills-y-estructura.md`).
- Instalada la fase 0 de skills y plugins (`SKILLS.md`).
- Aplicados los permisos (43 políticas, funciones `checkin`, `event_qr`, `ranking`, `moderate_profile`, vistas `profiles` y `offer_interest_counts`) y probados como socio, Junta, caducado y sin sesión. El revisor de seguridad de Supabase no da avisos.
- Web puesta al día con `main` de startuc3m/start-uc3m (landing, eventos, Start Skills, mentorías), conservando el panel. «Hazte socio» e «Iniciar sesión» de la web abren la demo del panel; las rutas están en `site.panel` (`src/lib/site.ts`). 300 pruebas y build completos.
- Revisión de diseño de la demo con las skills de Jakub Krehel (better-layout, viewport-audit) y Emil Kowalski (mobile-native): 0 desbordes en 171 combinaciones de pantalla y ancho, todo lo táctil a 44 px o más, axe sin fallos en claro y oscuro. Ofertas con enlace para aplicar, sin pantalla de interesados; CV visible para socios; correo nunca visible (decisión 0010). Los cambios ya están aplicados en `src/panel/demo/`.
- Acceso, activación y alta de 7 pasos en la demo (spec 001): formularios dentro del panel, código de 6 cifras, crear cuenta tras el pago, departamento solo para starters, zonas táctiles de 44 px y botón «Crear mi cuenta del área de socios» en `/socios/gracias`. 305 pruebas y build completos.
- Cargados los datos de ejemplo del prototipo (`supabase/seed.sql`): 18 cuentas `@example.com` sin contraseña, 14 eventos, 18 sellos, 7 ofertas, 6 empresas y 4 startups. Comprobado por rol con esas cuentas. Guía en `docs/guias/datos-de-ejemplo.md`.
- Creado el almacenamiento (migración 7): `photos` público, `cvs` y `receipts` privados, con 13 políticas probadas por rol.
- Cargados en `whatsapp_migration` los 342 teléfonos del grupo «Comunidad Start» con su etiqueta: 9 de Junta, 23 starters y 310 socios (migración 6 para los campos `title` y `department`). Son datos reales y solo están en la base de datos; no hay copia en el repositorio. Sin nombres ni responsables marcados todavía.
- Decisión 0009: el CV es opcional y visible para los demás socios (migración 5).
- Decisión 0008: las ofertas enlazan fuera y el autor no ve interesados ni CV (migración 4).
- Creado el proyecto de Supabase «Panel de socios» (ref `xhjepyqmuxvqnqdsknmj`, UE, plan gratuito) en la organización «EstrellaTP» y aplicada la migración de las 15 tablas (`supabase/migrations/20261217181535_panel_tablas.sql`), con RLS activado y sin políticas todavía. Un primer intento en la organización «Mentoría» se retiró el mismo día.
- Copiado el código de la rama `feat/panel-demo` de `startuc3m/start-uc3m` (commit `e9fe90f`, 307 ficheros, web pública incluida), sin su historial de git. `README.md`, `.gitignore` y `docs/README.md` se fusionaron con los de esta carpeta; el resto está tal cual.
- Creada la estructura base de esta carpeta y registradas las decisiones 0001 a 0007.
