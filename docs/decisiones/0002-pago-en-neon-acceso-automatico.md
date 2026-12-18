# 0002 · El pago se queda en Neon y da acceso automático

- **Estado:** aceptada
- **Fecha:** 17/12/2026

## Contexto
El alta y el cobro de la cuota ya funcionan sobre Postgres en Neon, con Stripe, Resend y Notion. Una propuesta anterior exigía que IT o la Junta autorizasen a cada persona tras pagar.

## Decisión
El sistema de pago no se migra. Cuando el webhook de Stripe confirma un pago, además avisa a Supabase: crea la cuenta, la fila en `users` y una `memberships` pagada. Tiene acceso quien tenga una membresía pagada y sin caducar.

## Consecuencias
- Nadie espera a que le autoricen: paga y entra.
- `memberships` en Supabase es una copia; Neon sigue siendo la fuente de verdad del pago.
- Si el aviso a Supabase falla, el alta en Neon no se deshace y hay que poder reintentarlo.
- El acceso caduca solo el 1 de septiembre.
