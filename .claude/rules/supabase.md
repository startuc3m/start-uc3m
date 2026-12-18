---
paths:
  - "supabase/**"
---

# Base de datos (Supabase)

- El modelo de referencia es `docs/panel-modelo.md`. Si una migración se desvía de él, se actualiza ese documento en el mismo commit.
- Toda tabla lleva `enable row level security` en la migración que la crea, y al menos una política por operación que se permita.
- Las políticas usan `auth.uid()` y las funciones `has_access()` e `is_junta()`. Nunca se lee el rol de `user_metadata`, porque el usuario puede modificarlo.
- Las funciones `security definer` van en un esquema no expuesto, con `set search_path = ''`.
- Los puntos, sellos y check-ins solo se escriben desde la función `checkin()`; ningún cliente inserta directamente en `checkins`, `points_ledger` ni `user_stamps`.
- Cada política nueva lleva su prueba en `supabase/tests/`, ejecutada como socio, como junta y sin sesión (skill `supabase-rls-policies`).
- Una migración ya aplicada no se edita: se añade otra.
