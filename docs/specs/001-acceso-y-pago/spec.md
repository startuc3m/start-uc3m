# 001 · Acceso y pago: hacerse socio y activar la cuenta

- **Estado:** pendiente de aprobación
- **Aprobada por:** pendiente
- **Fecha:** 2026-12-17

## Para qué

Que entrar en el área de socios sea un solo camino. Quien paga el Neon Pass entra en el panel en ese mismo momento. Quien ya es socio activa su cuenta con el correo que dio a Start. En los dos casos termina con el perfil hecho y dentro del panel.

## Decidido en la conversación (17/12)

- **El pago no cambia.** Misma página `/socios`, mismos tramos, Starter por invitación, Stripe Checkout, Neon como fuente de verdad, correo de bienvenida y ficha en Notion.
- **Pagar = entrar.** Al volver de Stripe, la persona crea su cuenta con **Google** o con **correo y contraseña** y rellena su perfil, sin esperar ningún correo.
- **Botón nuevo «Soy socio, activar mi cuenta».** Escribe el correo que dio a Start y configura su cuenta desde ahí.
- **El back de Supabase solo crece en una tabla**, la de los socios de antes (`legacy_members`). Lo que ya existe (15 tablas, permisos y funciones) no se toca.
- **Dos grupos de socios** (aclarado a las 23:35):
  - **Los de antes (~50):** se apuntaron cuando nada se guardaba solo y están apuntados a mano en Notion. Llegan en un CSV con correo, tipo de socio, teléfono y número de socio (decorativo). Entran por «Activa tu cuenta».
  - **Los nuevos:** pagan por la web (Neon + Stripe) y entran por «pagar = entrar».
- **El identificador de cada socio es el de Supabase Auth** (`users.id` = `auth.users.id`). El número de socio es solo decorativo.
- **El CSV aún no ha llegado:** se construye como si existiera, con uno de ejemplo inventado.
- **La tabla `whatsapp_migration` se conserva sin tocar, pero no se usa** (puede que en una semana se confirme su uso).
- **Enfoque A:** dos funciones nuevas en `api/`, como el pago actual (ver «Enfoques»).

## Historias de usuario

- **US1.** Como persona que acaba de pagar el Neon Pass, quiero crear mi cuenta del panel al volver de Stripe para empezar a usarlo sin esperar nada.
- **US2.** Como socio que pagó antes de que existiera el panel, quiero activar mi cuenta con el correo que di a Start.
- **US3.** Como socio nuevo, quiero rellenar lo imprescindible del perfil en pocos pasos y dejar lo opcional para después.

## Los dos caminos, pantalla a pantalla

### Camino 1 · Hazte socio (pago nuevo)

```
Web: «Hazte socio» ─▶ /socios (formulario de pago, sin cambios) ─▶ Stripe
      ─▶ /socios/gracias?session_id=…
           «¡Pago hecho! Eres el socio Nº 0143»
           [ Crear mi cuenta del panel ]  ─▶ /panel/crear-cuenta?session_id=…
                                              [ Continuar con Google ]
                                              ── o ──
                                              Correo (rellenado con el del pago) · Contraseña
                                              [ Crear cuenta ]
                                         ─▶ /panel/perfil-inicial  ─▶ /panel/listo
```

### Camino 2 · Soy socio, activar mi cuenta

```
Web: «Iniciar sesión» ─▶ /panel/entrar
      [ Continuar con Google ]   Correo · Contraseña  [ Entrar ]
      ¿Ya eras socio y es tu primera vez?  [ Activar mi cuenta ]  ─▶ /panel/activar
      ¿Aún no eres socio?  Hazte socio ─▶ /socios
/panel/activar:  «El correo que diste a Start»  [ Enviar código ]
      ─▶ «Te hemos mandado un código de 6 cifras a a***@alumnos.uc3m.es»  [ ______ ]  [ Entrar ]
      ─▶ «¿Cómo quieres entrar a partir de ahora?»  [ Con Google ]  [ Con contraseña ]
      ─▶ /panel/perfil-inicial  ─▶ /panel/listo
```

### Perfil inicial (los dos caminos): 7 pasos

Diseño en el lienzo «Panel de socios · Entrar, pagar y activar» (móvil y ordenador).

| Paso | Qué pide | Columnas | Obligatorio |
|---|---|---|---|
| 1 · Tus datos | Nombre, apellidos y teléfono (rellenos con lo del pago o del CSV). Correo y tipo de socio, solo lectura | `name`, `surname`, `phone` | Sí |
| 2 · Tus estudios | Universidad (lista de `universities`), carrera, curso del 1.º al 6.º | `university_id`, `degree`, `course_year` | Sí |
| 3 · Tu departamento | **Solo los starters**: Eventos, IT, Legal, Marketing o RRHH. A responsables y Junta se lo pone la Junta y lo ven en el paso 1. Los socios no ven este paso (van «de 6») | `department` | Sí, para starters |
| 4 · Sobre ti | Foto (≤5 MB), frase (≤90), «Busco / Ofrezco» y texto, intereses (chips) | `photo_path`, `bio`, `looking`, `interests` | No: el paso no se puede saltar, pero los campos se pueden dejar vacíos |
| 5 · Personalidad | Los 16 tipos en sus 4 familias y el enlace «hacer el test» (sin opción «prefiero no decirlo») | `personality` | No |
| 6 · Enlaces y CV | LinkedIn, Instagram, web, otro enlace y CV en PDF (≤5 MB) | `linkedin`, `instagram`, `web`, `other_link`, `cv_path` | No |
| 7 · Privacidad | «Aparecer en Gente» (activado), aceptar la privacidad y novedades por correo | `profile_visible`, `privacy_accepted_at`, `privacy_version`, `marketing_opt_in` | Aceptar la privacidad, sí |

Lo de los pasos 1–3 y 7 se guarda todo junto al pulsar «Terminar», con `POST /api/panel/alta`. El departamento lo escribe el servidor en ese momento: después, el trigger `users_guard` impide que la persona lo cambie, que es lo que se busca («para cambiarlo, pídeselo a la Junta»). No hay botón «Saltar»: todos pasan por los 7 pasos (6 los socios). Los pasos con campos opcionales (4–6) se guardan desde el navegador tras crear la cuenta, con los permisos ya probados. La foto va al bucket `photos` y el CV a `cvs`.

### Listo

Carné con nombre, Nº de socio, temporada 26/27 y «Válido hasta el 31 ago 2027». Botón «Ir al panel».

## Cómo funciona por detrás

Las dos funciones comparten una pieza (`api/_lib/panel.mjs`): **comprobar el derecho** de un usuario de Supabase Auth ya autenticado a ser socio (por la lista de antes o por un pago de Neon), y **darle de alta** en Supabase. Escribe con la clave secreta, solo en el servidor. La prueba del derecho es una de dos:
- **Por pago:** el `session_id` de Stripe (camino 1).
- **Por correo:** el correo verificado de la sesión de Supabase (camino 2, y al entrar después sin cuenta). Se busca primero en la lista de socios de antes (`legacy_members`) y, si no está, en los pagos de Neon.

1. **`POST /api/panel/activar`** (camino 2, primer paso). Recibe `{ email }`. Si ese correo está en la lista de socios de antes sin reclamar, o tiene un pago `paid` en Neon, pide a Supabase que mande el código de 6 cifras a ese correo y responde `{ enviado: true }`. Si no la hay, responde `{ enviado: false }` **sin mandar nada**. Lleva límite de intentos por IP y por correo (`rateLimit`) y tiempo mínimo de respuesta (`padTiming`).
2. **Código** (en el navegador). `supabase.auth.verifyOtp({ email, token, type: 'email' })` abre la sesión. Después, «¿Cómo quieres entrar a partir de ahora?»: contraseña con `updateUser({ password })` o Google con `linkIdentity({ provider: 'google' })`.
3. **`POST /api/panel/reclamar`** con `{ session_id? }` y el token de la sesión (cabecera `Authorization`). Comprueba el derecho y **no escribe nada**: responde con lo que hace falta para rellenar el perfil inicial (nombre completo, teléfono si lo hay, número de socio y modalidad), o con el error que toque.
4. **`POST /api/panel/alta`** con `{ session_id?, perfil }`, al pulsar «Terminar» en el perfil inicial. Vuelve a comprobar el derecho (no se fía del paso 3), valida el perfil y, **en una sola transacción**, crea `users` y `memberships`. Si ya existe la fila de este mismo usuario con esta misma membresía, responde bien sin duplicar (idempotente).
5. **Después**, cualquier cambio del perfil lo hace el navegador con la sesión del usuario (`update` sobre `users`, con los permisos ya probados). El trigger `users_guard` impide tocar rol, etiqueta, número, estado y correo.

Comprobaciones del derecho (pasos 3 y 4):
- La sesión de Supabase es válida (`auth.getUser(token)`).
- **Por pago:** Stripe dice que la sesión de checkout está `paid` y no es de mentoría (`metadata.kind`). La membresía de Neon con ese `stripe_session_id` está `paid` (si aún está `reserved`, el aviso de Stripe no ha llegado: ver 1.5).
- **Por correo:** el correo verificado está en `legacy_members` sin reclamar, o tiene una membresía `paid` en Neon.
- Esa membresía no está ya en Supabase con otro usuario (`memberships.stripe_checkout_session_id` es único). Si lo está: «Este pago ya tiene una cuenta. Entra con ella».
- Si este usuario de Auth ya tiene fila en `users` con otro número de socio, se niega: «Esta cuenta ya es de otro socio» (una cuenta, una persona).

### Qué se guarda al terminar el perfil inicial

| Supabase | Valor |
|---|---|
| `users.id` | id del usuario de Auth |
| `users.email` | el de Neon (el del pago) o el del CSV, aunque la cuenta de Google tenga otro |
| `users.name`, `users.surname` | los que escribe la persona; se proponen partiendo el nombre completo de Neon o del CSV por el primer espacio |
| `users.phone` | el que escribe la persona; se propone el de Neon o el del CSV si existe. Formato `+34…` (8–15 cifras). Si ya está en otra cuenta: «Ese teléfono ya está en otra cuenta. Escribe a la Junta» |
| `users.member_number` | el de Neon o el del CSV (decorativo; ver «Números de socio repetidos») |
| `users.title` / `role` | CSV: según «tipo»; pago por la web: `socio` / `socio` |
| `users.university_id`, `degree`, `course_year` | los del perfil inicial |
| `users.privacy_accepted_at` / `privacy_version` | **el momento en que marca la casilla en el perfil inicial** y la versión vigente de la política. Neon no guarda la aceptación del pago, así que se pide de nuevo aquí |
| `users.marketing_opt_in` | la casilla opcional de comunicaciones |
| `users.profile_visible` | `true` (ver «Decisiones mías») |
| `memberships` | `academic_year = '2026-27'`, `plan` (`standard` → `estandar`, `premium` → `starter`), `tier`, `amount_cents` = `price_cents`, `currency = 'eur'`, `payment_method = 'stripe'`, `status = 'pagada'`, `paid_at`, `expires_at = 2027-09-01`, `stripe_checkout_session_id`, `stripe_payment_intent_id` |

**«Cuenta lista»** = existe la fila de `users`. Si alguien cierra la pestaña antes de terminar el perfil inicial, no se ha creado nada en Supabase y la siguiente vez que entre vuelve al perfil inicial.

**Comprobado en la base de datos (17/12):** no hay ningún trigger sobre `auth.users`, así que registrarse en Auth no crea filas. `role`, `title`, `status`, `profile_visible` e `interests` tienen valor por defecto. `phone`, `email` y `member_number` son únicos, y `phone` tiene que tener el formato `^\+[0-9]{8,15}$`. `memberships` admite una por persona y curso, y `stripe_checkout_session_id` y `stripe_payment_intent_id` son únicos.

### Entrar después (cualquier camino)

`/panel/entrar` con Google o con correo y contraseña. Si la sesión es válida pero el usuario no tiene fila en `users`, se comprueba su derecho por correo y, si lo tiene, va al perfil inicial. Si no está en la lista ni tiene pago, se ve «No encontramos un socio con este correo» con los enlaces «Hazte socio» y «Escribir a la Junta».

## Socios de antes: la lista del CSV

**Tabla nueva `public.legacy_members`** (la única migración de esta funcionalidad):

| Columna | Tipo | Notas |
|---|---|---|
| `email` | text, clave primaria | en minúsculas |
| `title` | `user_title` | sale de «tipo de socio» del CSV |
| `phone` | text | `+34…`; vacío si el CSV no lo trae |
| `member_number` | int | decorativo, el de Notion |
| `full_name` | text | si el CSV lo trae |
| `imported_at` | timestamptz | cuándo se cargó |
| `claimed_by` | uuid, único, FK → `users.id` | se rellena al terminar el perfil inicial |

RLS activado. Sin permisos para `anon`. La Junta puede leerla (como `whatsapp_migration`). Solo el servidor escribe, con la clave secreta.

**Formato del CSV** (cabeceras sin importar mayúsculas ni tildes): `email`, `tipo`, `telefono`, `numero` y, si lo hay, `nombre`. «Tipo» acepta `socio`, `starter`, `responsable` y `junta`. Cualquier otro valor entra como `socio` y sale en el informe.

**Carga:** `npm run panel:importar -- ruta/al/fichero.csv`. Es un script de Node con la clave secreta. Valida cada fila (correo, teléfono, tipo, duplicados) y actualiza o inserta por correo. Nunca cambia una fila ya reclamada. Al final imprime un informe: cargadas, actualizadas, con avisos y rechazadas. El CSV real **nunca** entra en el repositorio (`.gitignore`). Hay uno inventado en `supabase/ejemplos/socios-antes-ejemplo.csv` para probar.

**Al activar, desde la lista:**
- `users.title` y `users.role` salen del tipo (`responsable`/`junta` → rol `junta`).
- Teléfono y nombre se proponen en el perfil inicial.
- `users.member_number` es el del CSV.
- `memberships`: `academic_year = '2026-27'`, `plan = 'estandar'`, `amount_cents = 0`, `payment_method = 'notion'`, `status = 'pagada'`, `paid_at = imported_at`, `expires_at = 2027-09-01`, sin ids de Stripe.

**Pagos de Neon:** el sistema de pago automático es posterior a la lista de Notion, así que **todo pago `paid` de Neon cuenta para 26/27** (mi decisión).

**Número de socio (una sola numeración, decidido el 17/12):** el número sigue dándose y sale siempre en el carné. Los socios de antes conservan el suyo de Notion y los que paguen a partir de ahora siguen la serie (si el último del CSV es el 50, el siguiente pago es el 51). El número lo da Neon al confirmar el pago (`member_number_seq`), así que basta con ajustar ese contador una vez, después de cargar el CSV: `select setval('member_number_seq', <número más alto>);`. Es un ajuste de datos en Neon, no un cambio del código de pago. `npm run panel:importar` calcula el número más alto entre el CSV y los pagos ya hechos en Neon, imprime el comando exacto e informa de cualquier número repetido entre Notion y Neon para resolverlo antes de activar cuentas. Si aun así al dar de alta a alguien su número ya existe en Supabase, el alta se hace igual sin número y queda un aviso en el registro del servidor.

## Criterios de aceptación

- **1.1** CUANDO alguien vuelve de Stripe con un pago confirmado y crea su cuenta con Google o con correo y contraseña, EL sistema DEBE dejarle dentro del perfil inicial sin pedirle ningún correo.
- **1.2** CUANDO el correo de la cuenta de Google es distinto del correo del pago, EL sistema DEBE unir igualmente la cuenta a ese pago.
- **1.3** CUANDO se usa un `session_id` de un pago ya reclamado por otra cuenta, EL sistema DEBE negarlo con «Este pago ya tiene una cuenta. Entra con ella».
- **1.3b** CUANDO la cuenta ya pertenece a otro socio, EL sistema DEBE negarlo con «Esta cuenta ya es de otro socio».
- **1.4** CUANDO el `session_id` no existe, no está pagado o es de una mentoría, EL sistema DEBE negarlo sin crear nada.
- **1.5** CUANDO el aviso de Stripe (webhook) aún no ha llegado pero la sesión de Stripe está `paid`, EL sistema DEBE esperar y reintentar hasta 10 s, porque la membresía de Neon solo pasa a `paid` cuando llega el aviso; si no llega, DEBE mostrar «Estamos confirmando tu pago» con un botón para reintentar.
- **2.0** CUANDO un correo de la lista de socios de antes pide activar, EL sistema DEBE mandar el código y, al terminar el perfil, DEBE poner la etiqueta del CSV y marcar la fila como reclamada.
- **2.1** CUANDO un correo con membresía pagada en Neon pide activar, EL sistema DEBE mandar un código de 6 cifras a ese correo.
- **2.2** CUANDO el correo no está en la lista ni tiene membresía pagada, EL sistema NO DEBE mandar nada y DEBE decir «No encontramos un socio con este correo» con enlace a escribir a la Junta.
- **2.3** CUANDO el código es correcto, EL sistema DEBE crear la cuenta, pedir cómo entrar a partir de ahora y llevar al perfil inicial.
- **2.4** CUANDO alguien ya activado intenta activar otra vez, EL sistema DEBE dejarle entrar (no duplica nada).
- **2.5** CUANDO se superan 5 intentos por correo o 20 por IP en una hora, EL sistema DEBE responder «Demasiados intentos, prueba en un rato».
- **3.1** CUANDO falta un dato obligatorio, EL sistema NO DEBE dejar continuar y DEBE marcar el campo con el error al lado.
- **3.2** CUANDO se guarda el perfil inicial, EL sistema DEBE dejar la cuenta con acceso hasta el 1 de septiembre de 2027.
- **3.3** CUANDO una persona entra sin haber terminado el perfil inicial, EL sistema DEBE llevarla a él, y no DEBE existir aún ninguna fila suya en `users`.
- **3.4** CUANDO el teléfono ya está en otra cuenta, EL sistema DEBE decirlo al lado del campo y no crear nada.
- **4.1** EL sistema NO DEBE leer ni escribir la tabla `whatsapp_migration`.
- **5.1** CUANDO se carga un CSV, EL sistema DEBE informar fila a fila de lo rechazado y NO DEBE cambiar filas ya reclamadas.
- **5.2** CUANDO se carga el mismo CSV dos veces, EL resultado DEBE ser el mismo (sin duplicados).

## Permisos

| Acción | Socio | Junta | Sin sesión |
|---|---|---|---|
| Pedir código de activación | — | — | Sí, solo si el correo tiene membresía pagada |
| Reclamar una membresía | Solo la suya (por `session_id` o por su correo verificado) | Igual | No |
| Completar su perfil inicial | Solo el suyo | Solo el suyo | No |
| Crear filas en `users` y `memberships` | No (lo hace el servidor al terminar el perfil inicial) | No | No |

## Datos personales

Nombre, apellidos, correo, teléfono, número de socio, tipo de socio, estudios y aceptación de privacidad. Vienen de Neon (recogidos al pagar), del CSV de Notion o los escribe la persona. `legacy_members` solo la leen la Junta y el servidor; cuando todos hayan activado su cuenta, se puede vaciar (plazo por decidir). El teléfono y el correo solo los ven su dueño y la Junta (decisión 0010). Las claves secretas de Supabase, Stripe y Neon solo están en el servidor.

## Enfoques considerados

- **A. Funciones del servidor de la web (`api/`)** — **elegido.** Mismo sitio y mismo estilo que el pago actual, con las claves secretas en el servidor. En local funciona con `npm run dev:api`.
- **B. Funciones de Supabase (Edge Functions).** La misma lógica alojada en Supabase. Descartado: es otro sitio que mantener y tendría que conectarse a Neon desde fuera.
- **C. Que solo el aviso de pago (webhook) cree las cuentas.** Descartado: obliga a entrar con el mismo correo del pago, y el camino 2 necesitaría una función igualmente.

## Fuera del alcance

- Cambiar el pago, los tramos, los precios o la página `/socios`, salvo el botón de `/socios/gracias`.
- Conectar con Supabase el resto del panel (Inicio, Comunidad, Eventos…), que sigue siendo la demo.
- Usar los teléfonos de WhatsApp.
- Renovaciones del curso 27/28.
- Cambiar el webhook de Stripe: no hace falta con este enfoque.

## Configuración que hace una persona (no código)

1. **Google en Supabase:** cliente OAuth en Google Cloud (de Start) y activar el proveedor en Supabase → Authentication → Providers. Sin esto, el botón de Google se oculta.
2. **Direcciones permitidas** en Supabase → Authentication → URL Configuration: `http://localhost:4321/**` y la de producción.
3. **Plantilla del correo de código** en Supabase (en castellano, con `{{ .Token }}`).
4. **Correo propio (SMTP con Resend)** antes de abrirlo a todos: el correo por defecto de Supabase solo permite unos pocos envíos por hora.
5. **Variables en `.env.local`:** `PANEL_SUPABASE_URL`, `PANEL_SUPABASE_SECRET_KEY` (servidor), `PUBLIC_PANEL_SUPABASE_URL`, `PUBLIC_PANEL_SUPABASE_KEY` (navegador). Nunca las del Start Camp.

## Decisiones mías (revísalas)

- **Rutas reales nuevas** (`/panel/entrar`, `/panel/activar`, `/panel/crear-cuenta`, `/panel/perfil-inicial`, `/panel/listo`), aparte de la demo (`/panel/demo/`), que no cambia.
- **«Hazte socio» de la web vuelve a llevar a `/socios`** (el pago real) e **«Iniciar sesión» lleva a `/panel/entrar`** (`site.panel`).
- **«Ir al panel»**, al terminar, abre la demo hasta que el resto del panel esté conectado.
- **Ajustar el contador de Neon** una sola vez tras cargar el CSV, para que la numeración siga la serie de Notion.
- **Partir `full_name`** por el primer espacio como propuesta, y que la persona lo corrija.
- **Crear la fila de `users` al terminar el perfil inicial**, no al volver de Stripe. Así no hay que inventar teléfonos ni fechas de aceptación de privacidad, y nada queda a medias en Supabase.
- **Pedir de nuevo la aceptación de privacidad** en el perfil inicial, porque Neon no la guarda.
- **Una cuenta de Auth, un socio.**
- **`profile_visible = true`** por defecto en el paso 7 (la persona lo puede apagar).
- **Intereses como chips** de una lista corta (Startups, Marketing, Diseño, Tecnología, Finanzas, Impacto social, Producto, Ventas, IA, Legal). La lista es mía: cámbiala si queréis otra.

## Dudas abiertas

- **El CSV real de Notion** (llegará pronto). Al recibirlo, se comprueba que sus cabeceras y valores de «tipo» encajan con el formato de arriba.
- **Cuánto tiempo se guarda `legacy_members`** después de que todos activen su cuenta.
- Pendiente de la Junta: si se usarán los teléfonos de WhatsApp (dentro de una semana).
