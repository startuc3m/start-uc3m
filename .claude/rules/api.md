---
paths:
  - "api/**"
---

# Funciones de servidor y webhook

- El webhook de Stripe verifica la firma antes de hacer nada y es idempotente: un reintento no duplica cuentas, membresías ni correos.
- El alta en Neon es la fuente de verdad del pago. Si el aviso a Supabase falla, no se deshace el alta: se registra el error y se puede reintentar.
- La clave secreta de Supabase (`PANEL_SUPABASE_SECRET_KEY`) solo se usa aquí. Nunca se devuelve al cliente ni se escribe en un log.
- Cada endpoint comprueba la sesión con Supabase Auth; el cliente nunca decide su identidad ni su rol.
