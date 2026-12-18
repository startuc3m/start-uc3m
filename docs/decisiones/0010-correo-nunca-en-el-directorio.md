# 0010. El correo nunca se ve en el directorio

- Estado: aceptada
- Fecha: 2026-12-17

## Contexto

El prototipo tenía un interruptor «Mostrar mi correo en el perfil». Se llegó a dar soporte en el back (migración `20261217211310_panel_correo_visible_opcional.sql`, columna `users.show_email`), pero la decisión final es que el correo no se enseña en el perfil.

## Decisión

El correo no aparece nunca en el directorio (`profiles`). Solo lo ven su dueño y la Junta, igual que el teléfono. No hay opción para mostrarlo. Para contactar con alguien están LinkedIn y los demás enlaces del perfil.

## Consecuencias

- Migración `20261217211843_panel_correo_nunca_en_el_directorio.sql`: quita `users.show_email` y deja `private.directory()` y `public.profiles` sin correo. Las dos migraciones quedan en el historial; las migraciones aplicadas no se editan.
- El front quita el interruptor de Ajustes y no enseña correos en los perfiles ajenos.
- Comprobado con Álvaro: ve los mismos 16 perfiles y la vista no tiene columnas de correo ni de teléfono.
