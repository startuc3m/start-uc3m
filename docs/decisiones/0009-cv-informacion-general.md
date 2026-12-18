# 0009 · El CV es información general del perfil

- **Estado:** aceptada
- **Fecha:** 17/12/2026

## Contexto
El CV se pensó como privado: solo lo veía quien publicaba una oferta a la que el socio se había apuntado. La decisión 0008 quitó ese uso, y el CV quedó visible solo para su dueño y la Junta.

## Decisión
El CV es una parte más del perfil. Subirlo es opcional: quien lo sube lo enseña a los demás socios con acceso al panel, y quien no quiera que se vea no lo sube. Fuera del panel, sin sesión, no se ve.

## Consecuencias
- La vista `profiles` incluye `cv_path`.
- En el almacenamiento, los CV los puede abrir cualquier socio con acceso, y solo su dueño puede subirlos o borrarlos.
- El front debe decirlo claramente al subir el CV: «lo verán los demás socios».
- El teléfono y el correo siguen siendo privados (dueño y Junta).
- Si el perfil está oculto (`profile_visible = false`), su CV tampoco se ve.
