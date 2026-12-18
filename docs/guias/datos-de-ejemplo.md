# Datos de ejemplo

Para desarrollar y probar el front hay un juego de datos inventados en `supabase/seed.sql`. Son los mismos del prototipo (`src/panel/demo/data.js`). No son una migración: no se cargan en producción.

## Qué contiene

| Qué | Cuántos |
|---|---|
| Personas (cuenta, perfil, membresía y QR personal) | 18 |
| Universidades | 20 |
| Eventos, cada uno con su sello | 14 |
| Sellos entregados | 48 |
| Check-ins hechos (Start Camp) | 4 |
| Empresas | 6 |
| Ofertas, con 39 «me interesa» | 7 |
| Startups | 4 |

Las fechas se desplazan solas: el «hoy» del prototipo (21/11/2026) pasa a ser el día en que se ejecuta el archivo. Recién cargado hay eventos pasados, uno con el check-in abierto ese mismo día (`notion`) y varios futuros. Con los días, los futuros van pasando; para refrescarlos hay que recargar los datos.

No toca `whatsapp_migration`.

## Cuentas para probar cada caso

Todas son `<nombre>@example.com`.

| Cuenta | Etiqueta | Permisos | Sirve para probar |
|---|---|---|---|
| `alvaro` | Starter · IT | socio | El caso normal. Es el «yo» del prototipo |
| `nora` | Socio | socio | Un socio sin cargo ni puntos |
| `lidia` | Junta | junta | Todo lo de la Junta |
| `hugo` | Responsable · Eventos | junta | Un responsable (cuenta como Junta) |
| `ivan` | Socio | socio | Perfil oculto: no sale en el directorio |
| `paula` | Socio | sin acceso | Cuota caducada: entra pero no ve nada |

El resto: `lucia`, `carla` (starters); `marta`, `gema`, `andres` (responsables); `pablo`, `diego`, `sara`, `elena`, `mario`, `jorge`, `ines` (socios).

## Cómo entrar con una cuenta de ejemplo

Las cuentas se crean **sin contraseña**, así que nadie puede entrar con ellas hasta que se la pongas. Es a propósito: la contraseña no queda escrita en el repositorio.

En el panel de Supabase, SQL Editor:

```sql
update auth.users
   set encrypted_password = extensions.crypt('ELIGE-UNA-CONTRASEÑA', extensions.gen_salt('bf'))
 where email like '%@example.com';
```

Después se entra con `alvaro@example.com` (o la cuenta que toque) y esa contraseña.

Usa una contraseña larga y no la subas al repo: entre estas cuentas hay dos con permisos de Junta, que pueden leer todo lo que haya en la base de datos, incluida la tabla `whatsapp_migration`.

## Cómo cargarlos en una base nueva

1. Aplica antes todas las migraciones de `supabase/migrations/`.
2. Ejecuta `supabase/seed.sql` en el SQL Editor (o `supabase db reset` en local, que lo ejecuta solo).

Si ya hay datos de ejemplo, el archivo se detiene con el aviso «Ya hay datos de ejemplo cargados».

## Cómo quitarlos

Los datos de ejemplo tienen identificadores fijos, así que se pueden borrar sin tocar nada más:

```sql
delete from auth.users where email like '%@example.com';
delete from public.offers where apply_url like 'https://example.com/ofertas/%';
delete from public.companies where id in (
  select md5('seed:company:' || k)::uuid
  from unnest(array['fundacion','racks','lumen','start','arrayan','kilo']) k);
delete from public.stamps where id in (
  select md5('seed:stamp:' || k)::uuid
  from unnest(array['ventas','camp','build','skills','canas','pitch','rural','next','invest','canasNov',
    'podcast','cena','rural27','feria','notion','cafe','pitchDic','after']) k);
delete from public.events where id in (
  select md5('seed:event:' || k)::uuid
  from unnest(array['canas-nov','invest','podcast-38','cena','rural','notion','cafe','pitch-dic','after',
    'taller-ventas','feria','camp','canas-oct','build']) k);
```

Borrar las cuentas se lleva por delante sus perfiles, membresías, QR, check-ins, puntos, sellos entregados, «me interesa» y startups. Las universidades se quedan: son un catálogo real.

Este borrado no se ha probado todavía sobre la base de datos; pruébalo antes en una copia.
