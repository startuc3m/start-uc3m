# Panel de socios: modelo de datos y encargo para Code

Fecha: 17/12/2026. Sustituye al back de la rama `codex/panel-socios` (tablas `panel_*`), que **no se usa**.
Modelo visual: pizarra «Modelo de datos · Panel de socios» (https://claude.ai/artifact/QFEJ3YY7ppedWynYyrgUkq).
Front de partida: rama `feat/panel-demo` (`src/panel/demo/`), hoy con datos de mentira en `data.js`.

## Decisiones cerradas

1. **Supabase** para el panel, en un proyecto propio. Nunca el del Start Camp (`rufoyhnfrviquwcomoht`).
2. **El pago se queda en Neon.** Stripe, `memberships` de Neon, Resend y Notion no se tocan, salvo el aviso a Supabase del punto 3.
3. **Acceso automático al pagar el Neon Pass.** Sin invitaciones ni lista de correos autorizados.
4. **Dos niveles de permisos:** `role` = `socio` | `junta`. La etiqueta visible va aparte (`title`):

   | title (lo que se ve) | role (lo que puede hacer) |
   |---|---|
   | socio | socio |
   | starter | socio |
   | responsable | junta |
   | junta | junta |

   `department` (Marketing, IT…) es solo informativo, para pintar «Starter · Marketing».
5. **Puntos solo por QR del evento.** El socio escanea con su móvil el QR que enseña la junta en la puerta. No hay botón «Asistió», ni lista de apuntados, ni cancelaciones, ni penalización por no ir.
6. **Cada socio tiene su QR personal** (`user_qr_tokens`), que se enseña en el carné. No sirve para sumar puntos.
7. Se mantienen ofertas con empresas y «me interesa», CV privado, bio, intereses, enlaces, startups de socios y «qué busco / qué ofrezco».
9. **Las ofertas enlazan fuera** (decisión 0008): se publican con su enlace (`apply_url`) y se solicitan en esa web o correo. El autor no ve interesados ni CV y no recibe avisos; «me interesa» es un marcador personal.
8. Se mantienen `moderation_log` y `whatsapp_migration`.

## Tablas (15)

Convenciones: `uuid` con `gen_random_uuid()`, `timestamptz default now()`, `updated_at` con trigger, RLS activado en todas, enums como tipos de Postgres.

### Persona y pago

**users**: perfil del socio. `id` = `auth.users.id`.
| campo | tipo |
|---|---|
| id | uuid PK, FK → auth.users on delete cascade |
| member_number | int UK, NULL hasta pagar (el mismo número que da Neon) |
| role | enum `socio`, `junta`, default `socio` |
| title | enum `socio`, `starter`, `responsable`, `junta`, default `socio` |
| department | text, opcional |
| name, surname | text not null |
| email | text UK not null |
| phone | text UK not null, formato +34… |
| university_id | int FK → universities |
| degree | text not null |
| course_year | smallint 1–6 |
| photo_path | text (Storage) |
| bio | text |
| looking | text, «qué busco / qué ofrezco» (una frase) |
| interests | text[] |
| cv_path | text (Storage). Opcional; visible para los demás socios con acceso (decisión 0009) |
| linkedin, instagram, web, other_link | text, null si no hay. Checks: `linkedin` empieza por `https://linkedin.com/` o `https://www.linkedin.com/`; `web` y `other_link` por `https://`; `instagram` es el usuario sin @ (`^[A-Za-z0-9._]{1,30}$`). El formulario añade `https://` y quita la @ antes de guardar |
| personality | enum de los 16 códigos (INTJ…ESFP) |
| profile_visible | boolean default false |
| privacy_accepted_at | timestamptz not null |
| privacy_version | text not null |
| marketing_opt_in | boolean default false |
| status | enum `activo`, `baja` |
| created_at, updated_at | timestamptz |

Check: `(title in ('socio','starter') and role = 'socio') or (title in ('responsable','junta') and role = 'junta')`.

**universities**: catálogo. `id` int PK, `name` UK, `short_name`, `active` boolean. Seed con las 20 de `UNIVERSIDADES` en `data.js`; la UC3M es el valor por defecto.

**memberships**: copia del pago de Neon, una fila por curso pagado. Es lo que da acceso.
`id`, `user_id` FK → users, `academic_year` (`2026-27`), `plan` enum `estandar`/`starter`, `tier`, `amount_cents` ≥ 0, `currency` (EUR), `payment_method`, `status` enum `reservada`/`pagada`/`caducada`/`reembolsada`, `reserved_until`, `paid_at`, `expires_at` date (1 de septiembre), `stripe_checkout_session_id` UK, `stripe_payment_intent_id` UK, `receipt_path`, `created_at`.

**user_qr_tokens**: QR personal. `id`, `user_id` FK cascade, `token` UK (aleatorio, ≥ 128 bits), `created_at`, `revoked_at` (NULL = activo). Como mucho uno activo por usuario (índice único parcial `where revoked_at is null`).

**moderation_log**: lo que borra la junta de un perfil. `id` bigint, `target_user_id`, `field` enum `photo`/`linkedin`/`instagram`/`other_link`, `old_value`, `reason` not null, `moderator_id`, `created_at`. Se escribe siempre desde la función que borra el campo; no se edita ni se borra.

**whatsapp_migration**: temporal. Lista de quienes están en los grupos de WhatsApp, para invitarles y ver quién se ha dado de alta. `phone` PK, `name`, `group_name`, `title` (etiqueta que recibirá al darse de alta; `junta` y `responsable` conceden permisos de Junta), `department`, `invited_at`, `user_id` FK (se rellena cuando ese teléfono se da de alta), `created_at`. Contiene datos personales reales: no va en `seed.sql` ni en el repositorio. Solo la junta la lee. Se borra la tabla entera al terminar la migración.

### Eventos y recompensas

**events**: `id`, `slug` UK, `name` not null, `description`, `type`, `status` enum `borrador`/`publicado`/`cancelado`, `creator_id`, `points` int ≥ 0 (opciones del front: 0, 5, 10, 20, 30), `date_start` not null, `date_end` ≥ `date_start`, `checkin_opens_at` not null, `checkin_closes_at` > `checkin_opens_at`, `checkin_token` UK (el QR del evento), `members_only`, `capacity`, `place`, `place_link`, `price_label` («25 € socios», «Gratis»), `ticket_url`, `photo_promo_path`, `photos_link`, `created_at`, `updated_at`.

**checkins**: `id`, `user_id`, `event_id`, `created_at` (hora del escaneo). `unique (user_id, event_id)`.

**points_ledger**: `id` bigint, `user_id`, `delta` int ≠ 0, `reason` enum `evento`/`ajuste_junta`/`canje`, `checkin_id` UK (FK → checkins), `note` (obligatoria si `ajuste_junta`), `created_by` (NULL si lo hace el sistema), `created_at`. El saldo es `sum(delta)`; nunca se guarda un total aparte.

**stamps**: 0 o 1 por evento. `id`, `name`, `description`, `image_path`, `event_id` UK opcional, `created_by`, `created_at`.

**user_stamps**: `user_id` + `stamp_id` (PK compuesta), `checkin_id` (NULL si lo da la junta a mano), `awarded_by`, `awarded_at`.

### Ofertas y comunidad

**companies**: `id`, `name` UK, `description`, `logo_path`, `color`, `created_by`, `created_at`.

**offers**: `id`, `company_id` FK, `author_id` FK → users, `title`, `kind` enum `practicas`/`proyecto`/`voluntariado`/`hackathon`/`beca`, `description`, `place`, `duration`, `hours`, `pay`, `cover_path`, `apply_url` (web `https://` o correo `mailto:` donde se solicita), `closes_at` date, `status` enum `borrador`/`publicada`/`cerrada`, `created_at`, `updated_at`.

**offer_interests**: «me interesa». `offer_id` + `user_id` (PK compuesta, cascade al borrar la oferta), `created_at`. Es un marcador personal: nadie más ve quién se interesó, solo el recuento (vista `offer_interest_counts`).

**startups**: `id`, `founder_id` FK cascade, `name`, `pitch`, `sector`, `tag` («Busca cofundador/a»), `color`, `created_at`, `updated_at`. Un socio puede tener varias.

## Flujos

### Pago → acceso automático
En `api/stripe/webhook.mjs`, después de que `confirm_membership_payment` devuelva fila (es decir, la primera vez y no en reintentos):
1. `supabase.auth.admin.inviteUserByEmail(email)` si no existe aún el usuario en Auth. Si ya existe (renovación), se reutiliza.
2. Upsert en `users` con nombre, email, teléfono y `member_number` de Neon, y la aceptación de privacidad del formulario de pago.
3. Insert en `memberships` con `status = 'pagada'`, `expires_at` = 1 de septiembre siguiente y los ids de Stripe.

Igual que Notion y Resend: si Supabase falla, el alta en Neon no se deshace. Se registra en los logs y se puede reintentar a mano.

Variables nuevas en Vercel: `PANEL_SUPABASE_URL`, `PANEL_SUPABASE_SECRET_KEY` (solo servidor) y `PUBLIC_PANEL_SUPABASE_URL`, `PUBLIC_PANEL_SUPABASE_KEY` (publishable).

### Check-in por QR
1. La junta abre «QR del evento». Se muestra `checkin_token` en grande; conviene que el QR cambie cada pocos segundos (token + marca de tiempo firmada) para que no sirva una foto reenviada.
2. El socio abre «Escanear», lee el QR con la cámara y llama a una función `rpc('checkin', { token })`.
3. La función, en una sola transacción: comprueba que el socio tiene acceso, que el evento está `publicado` y dentro de `checkin_opens_at`–`checkin_closes_at`, inserta en `checkins` (si ya existe, devuelve «ya estabas»), inserta los puntos en `points_ledger` si `points > 0` y el sello en `user_stamps` si el evento tiene uno.
4. Los puntos y el sello llegan al momento.

## Seguridad (RLS)

Funciones `security definer` en un esquema no expuesto: `has_access()` (membresía pagada con `expires_at` ≥ hoy, o `role = 'junta'`) e `is_junta()`.

| tabla | socio | junta |
|---|---|---|
| users | ve perfiles con `profile_visible`; edita el suyo salvo `role`, `title`, `member_number`, `status` | todo |
| memberships | lee las suyas | lee todas; solo escribe el webhook |
| user_qr_tokens | lee el suyo | lee todos |
| events | lee publicados | crea y edita |
| checkins / points_ledger / user_stamps | lee los suyos; escribe solo vía `checkin()` | lee todos; ajustes manuales con nota |
| offers / companies | lee publicadas | crea y edita |
| offer_interests | crea, ve y borra los suyos | igual que un socio: solo los suyos |
| startups | lee todas; edita las suyas | todo |
| moderation_log / whatsapp_migration | nada | lee; escribe vía función |

Storage (migración 7): tres espacios.

| Espacio | Tipo | Rutas | Quién escribe | Quién lee |
|---|---|---|---|---|
| `photos` | público, imágenes ≤ 5 MB | `users/<id>/…`, `events/…`, `stamps/…`, `companies/…`, `offers/…` | cada socio en su carpeta `users/<su id>/`; la Junta en todo | cualquiera con la dirección exacta del archivo |
| `cvs` | privado, PDF ≤ 5 MB | `<id>/…` | su dueño | su dueño, la Junta y los socios con acceso si el perfil es visible |
| `receipts` | privado, PDF ≤ 2 MB | `<id>/…` | solo el servidor | su dueño y la Junta |

En los privados, el front pide una URL firmada de corta duración. El CV es información general del perfil (decisión 0009): lo abre cualquier socio con acceso; solo su dueño lo sube o lo borra. Sin sesión no se ve.

## Cambios en el front (`feat/panel-demo`)

- **Quitar:** botón «Asistió», lista de apuntados (`going`), cancelaciones, `NO_SHOW_PENALTY`, la lista `AUTHORIZED` y el código demo; `kind`/`position`/`manage_users`/`permissions` pasan a `role` + `title`.
- **Añadir:** pantalla «Escanear QR» (socio) y «QR del evento» (junta, desde la ficha del evento); `price_label` y `ticket_url` en la ficha del evento.
- **Conectar:** sustituir `data.js` por llamadas a Supabase con la misma forma de datos, pantalla a pantalla.

| pantalla | lee de |
|---|---|
| Acceso | Supabase Auth (enlace del correo de bienvenida, contraseña o Google) |
| Inicio | events, offers, startups, user_stamps (feed generado) |
| Perfil / carné | users, user_qr_tokens, points_ledger, user_stamps |
| Eventos | events, stamps, checkins |
| Ranking | points_ledger agrupado por mes |
| Ofertas | offers, companies, offer_interests |
| Comunidad / mapa | users visibles (personalidad), startups |
| Gestión (junta) | events, offers, companies, users, moderation_log, whatsapp_migration |
| Ajustes | users |

## Orden de trabajo

1. Proyecto Supabase dedicado + migración con las 15 tablas, enums, checks, índices y seed de universidades.
2. RLS y funciones `has_access`, `is_junta`, `checkin`, moderación.
3. Webhook de Stripe → Supabase (acceso automático). Probar en modo test.
4. Front: acceso y perfil/carné.
5. Eventos + check-in por QR.
6. Ofertas con enlace externo y «me interesa».
7. Comunidad, startups y ranking.
8. Gestión de la junta, moderación y migración de WhatsApp.

## Pendiente

- Elegir el proyecto Supabase del panel.
- Si los puntos se reinician cada curso (hoy no: el saldo es acumulado).
