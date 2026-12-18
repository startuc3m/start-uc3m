-- Panel de socios · Start UC3M
-- Migración 2: permisos. Funciones de acceso, políticas RLS, privilegios y funciones de negocio.
-- Referencia: docs/panel-modelo.md (sección «Seguridad»).
--
-- Reglas generales:
--   · Sin sesión (anon) no se ve nada.
--   · «Socio» = cuenta activa con una membresía pagada y sin caducar.
--   · «Junta» = users.role = 'junta'. El campo title nunca decide permisos.
--   · Las funciones con privilegios viven en el esquema private (no expuesto en la API).
--     Lo que el front llama está en public y es security invoker.

-- =====================================================================
-- 1. Privilegios base: se quita todo y se concede solo lo necesario
-- =====================================================================
revoke all on all tables in schema public from anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;
revoke all on all functions in schema private from public, anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
alter default privileges in schema private revoke execute on functions from public, anon, authenticated;

grant usage on schema private to authenticated;
-- random_token() es el valor por defecto de events.checkin_token: lo ejecuta quien inserta.
grant execute on function private.random_token() to authenticated;

-- =====================================================================
-- 2. Funciones de acceso (las usan las políticas)
-- =====================================================================
create function private.is_junta()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.users u
    where u.id = (select auth.uid()) and u.role = 'junta' and u.status = 'activo'
  );
$$;
comment on function private.is_junta() is 'true si quien llama es de la Junta (role = junta) y está activo.';

create function private.has_access()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.users u
    where u.id = (select auth.uid()) and u.status = 'activo'
      and (
        u.role = 'junta'
        or exists (
          select 1 from public.memberships m
          where m.user_id = u.id and m.status = 'pagada' and m.expires_at >= current_date
        )
      )
  );
$$;
comment on function private.has_access() is 'true si quien llama tiene acceso al panel: membresía pagada y sin caducar, o es de la Junta.';

create function private.is_visible(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.users u
    where u.id = p_user and u.profile_visible and u.status = 'activo'
  );
$$;
comment on function private.is_visible(uuid) is 'true si ese perfil es visible en el directorio.';

grant execute on function private.is_junta(), private.has_access(), private.is_visible(uuid) to authenticated;

-- =====================================================================
-- 3. users: columnas que un socio no puede cambiarse a sí mismo
-- =====================================================================
create function private.users_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- Sin sesión de usuario (webhook con clave secreta, SQL de administración): sin restricción.
  if (select auth.uid()) is null or private.is_junta() then
    return new;
  end if;
  if new.id is distinct from old.id
     or new.role is distinct from old.role
     or new.title is distinct from old.title
     or new.department is distinct from old.department
     or new.member_number is distinct from old.member_number
     or new.status is distinct from old.status
     or new.email is distinct from old.email
     or new.created_at is distinct from old.created_at then
    raise exception 'campo_protegido' using
      errcode = '42501',
      hint = 'Rol, etiqueta, departamento, número de socio, estado y correo solo los cambia la Junta.';
  end if;
  return new;
end;
$$;

create trigger users_guard before update on public.users
  for each row execute function private.users_guard();

-- =====================================================================
-- 4. Privilegios por tabla (qué operaciones existen para una sesión iniciada)
--    Las políticas de más abajo deciden sobre qué filas.
-- =====================================================================
grant select on public.universities, public.users, public.memberships, public.user_qr_tokens,
  public.moderation_log, public.whatsapp_migration, public.checkins, public.points_ledger,
  public.stamps, public.user_stamps, public.companies, public.offers, public.offer_interests,
  public.startups to authenticated;

-- events: todas las columnas menos checkin_token. El QR del evento solo sale por event_qr().
-- Consecuencia para el front: no se puede pedir select=* en events; hay que nombrar columnas.
grant select (id, slug, name, description, type, status, creator_id, points, date_start, date_end,
  checkin_opens_at, checkin_closes_at, members_only, capacity, place, place_link, price_label,
  ticket_url, photo_promo_path, photos_link, created_at, updated_at) on public.events to authenticated;

grant update on public.users to authenticated;
grant insert, update, delete on public.universities, public.whatsapp_migration, public.events,
  public.stamps, public.companies, public.offers, public.startups to authenticated;
grant insert on public.points_ledger to authenticated;
grant insert, delete on public.user_stamps, public.offer_interests to authenticated;

-- =====================================================================
-- 5. Políticas
-- =====================================================================

-- ---------- universities ----------
create policy universities_select on public.universities for select to authenticated
  using ((select private.has_access()));
create policy universities_insert on public.universities for insert to authenticated
  with check ((select private.is_junta()));
create policy universities_update on public.universities for update to authenticated
  using ((select private.is_junta())) with check ((select private.is_junta()));
create policy universities_delete on public.universities for delete to authenticated
  using ((select private.is_junta()));

-- ---------- users ----------
-- La tabla completa (teléfono, correo, CV…) solo la ve su dueño y la Junta.
-- El directorio de perfiles visibles sale por la vista public.profiles, con columnas seguras.
create policy users_select on public.users for select to authenticated
  using (id = (select auth.uid()) or (select private.is_junta()));
create policy users_update_own on public.users for update to authenticated
  using (id = (select auth.uid()) and (select private.has_access()))
  with check (id = (select auth.uid()));
create policy users_update_junta on public.users for update to authenticated
  using ((select private.is_junta())) with check ((select private.is_junta()));

-- ---------- memberships ----------
create policy memberships_select on public.memberships for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_junta()));

-- ---------- user_qr_tokens ----------
create policy user_qr_tokens_select on public.user_qr_tokens for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_junta()));

-- ---------- moderation_log ----------
create policy moderation_log_select on public.moderation_log for select to authenticated
  using ((select private.is_junta()));

-- ---------- whatsapp_migration ----------
create policy whatsapp_migration_select on public.whatsapp_migration for select to authenticated
  using ((select private.is_junta()));
create policy whatsapp_migration_insert on public.whatsapp_migration for insert to authenticated
  with check ((select private.is_junta()));
create policy whatsapp_migration_update on public.whatsapp_migration for update to authenticated
  using ((select private.is_junta())) with check ((select private.is_junta()));
create policy whatsapp_migration_delete on public.whatsapp_migration for delete to authenticated
  using ((select private.is_junta()));

-- ---------- events ----------
create policy events_select on public.events for select to authenticated
  using (((select private.has_access()) and status = 'publicado') or (select private.is_junta()));
create policy events_insert on public.events for insert to authenticated
  with check ((select private.is_junta()) and creator_id = (select auth.uid()));
create policy events_update on public.events for update to authenticated
  using ((select private.is_junta())) with check ((select private.is_junta()));
create policy events_delete on public.events for delete to authenticated
  using ((select private.is_junta()));

-- ---------- checkins ---------- (solo se escriben desde checkin())
create policy checkins_select on public.checkins for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_junta()));

-- ---------- points_ledger ----------
create policy points_ledger_select on public.points_ledger for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_junta()));
-- La Junta solo puede añadir ajustes manuales, firmados y con nota (la nota la exige la tabla).
create policy points_ledger_insert_junta on public.points_ledger for insert to authenticated
  with check ((select private.is_junta()) and reason = 'ajuste_junta'
    and created_by = (select auth.uid()) and checkin_id is null);

-- ---------- stamps ----------
create policy stamps_select on public.stamps for select to authenticated
  using ((select private.has_access()));
create policy stamps_insert on public.stamps for insert to authenticated
  with check ((select private.is_junta()) and created_by = (select auth.uid()));
create policy stamps_update on public.stamps for update to authenticated
  using ((select private.is_junta())) with check ((select private.is_junta()));
create policy stamps_delete on public.stamps for delete to authenticated
  using ((select private.is_junta()));

-- ---------- user_stamps ----------
-- Los sellos de un perfil visible los ve cualquier socio; los de uno oculto, solo su dueño y la Junta.
create policy user_stamps_select on public.user_stamps for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_junta())
    or ((select private.has_access()) and private.is_visible(user_id)));
create policy user_stamps_insert_junta on public.user_stamps for insert to authenticated
  with check ((select private.is_junta()) and awarded_by = (select auth.uid()) and checkin_id is null);
create policy user_stamps_delete_junta on public.user_stamps for delete to authenticated
  using ((select private.is_junta()));

-- ---------- companies ----------
create policy companies_select on public.companies for select to authenticated
  using ((select private.has_access()));
create policy companies_insert on public.companies for insert to authenticated
  with check ((select private.is_junta()) and created_by = (select auth.uid()));
create policy companies_update on public.companies for update to authenticated
  using ((select private.is_junta())) with check ((select private.is_junta()));
create policy companies_delete on public.companies for delete to authenticated
  using ((select private.is_junta()));

-- ---------- offers ----------
create policy offers_select on public.offers for select to authenticated
  using (((select private.has_access()) and status in ('publicada', 'cerrada')) or (select private.is_junta()));
create policy offers_insert on public.offers for insert to authenticated
  with check ((select private.is_junta()) and author_id = (select auth.uid()));
create policy offers_update on public.offers for update to authenticated
  using ((select private.is_junta())) with check ((select private.is_junta()));
create policy offers_delete on public.offers for delete to authenticated
  using ((select private.is_junta()));

-- ---------- offer_interests ----------
-- Cada uno ve los suyos; el autor de una oferta ve quién se interesó por ella.
create policy offer_interests_select on public.offer_interests for select to authenticated
  using (user_id = (select auth.uid())
    or exists (select 1 from public.offers o where o.id = offer_id and o.author_id = (select auth.uid())));
create policy offer_interests_insert on public.offer_interests for insert to authenticated
  with check (user_id = (select auth.uid()) and (select private.has_access())
    and exists (select 1 from public.offers o where o.id = offer_id and o.status = 'publicada'));
create policy offer_interests_delete on public.offer_interests for delete to authenticated
  using (user_id = (select auth.uid()));

-- ---------- startups ----------
create policy startups_select on public.startups for select to authenticated
  using ((select private.has_access()));
create policy startups_insert on public.startups for insert to authenticated
  with check ((select private.has_access()) and founder_id = (select auth.uid()));
create policy startups_update on public.startups for update to authenticated
  using (founder_id = (select auth.uid()) or (select private.is_junta()))
  with check (founder_id = (select auth.uid()) or (select private.is_junta()));
create policy startups_delete on public.startups for delete to authenticated
  using (founder_id = (select auth.uid()) or (select private.is_junta()));

-- =====================================================================
-- 6. Directorio: perfiles visibles con columnas seguras (sin teléfono, correo ni CV)
-- =====================================================================
create function private.directory()
returns table (
  id uuid, name text, surname text, title public.user_title, department text,
  university_id int, degree text, course_year smallint, photo_path text, bio text,
  looking text, interests text[], linkedin text, instagram text, web text, other_link text,
  personality public.personality_type, points int, created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select u.id, u.name, u.surname, u.title, u.department, u.university_id, u.degree, u.course_year,
    u.photo_path, u.bio, u.looking, u.interests, u.linkedin, u.instagram, u.web, u.other_link,
    u.personality,
    coalesce((select sum(p.delta) from public.points_ledger p where p.user_id = u.id), 0)::int,
    u.created_at
  from public.users u
  where u.status = 'activo'
    and (u.profile_visible or u.id = (select auth.uid()))
    and (select private.has_access());
$$;
grant execute on function private.directory() to authenticated;

create view public.profiles with (security_invoker = true) as
  select * from private.directory();
comment on view public.profiles is 'Directorio: perfiles visibles (y el propio) con columnas seguras y puntos totales. Solo para socios con acceso.';
grant select on public.profiles to authenticated;

-- Cuántas personas se han interesado por cada oferta (sin decir quiénes).
create function private.offer_interest_counts()
returns table (offer_id uuid, interested int)
language sql
stable
security definer
set search_path = ''
as $$
  select i.offer_id, count(*)::int
  from public.offer_interests i
  where (select private.has_access())
  group by i.offer_id;
$$;
grant execute on function private.offer_interest_counts() to authenticated;

create view public.offer_interest_counts with (security_invoker = true) as
  select * from private.offer_interest_counts();
comment on view public.offer_interest_counts is 'Número de interesados por oferta, sin identidades.';
grant select on public.offer_interest_counts to authenticated;

-- =====================================================================
-- 7. Ranking del mes: solo el equipo (title distinto de socio), solo nombre y puntos
-- =====================================================================
create function private.ranking(p_month date)
returns table (
  id uuid, name text, surname text, title public.user_title, department text,
  photo_path text, points int
)
language sql
stable
security definer
set search_path = ''
as $$
  select u.id, u.name, u.surname, u.title, u.department, u.photo_path,
    coalesce(sum(p.delta), 0)::int as points
  from public.users u
  left join public.points_ledger p
    on p.user_id = u.id
   and p.created_at >= date_trunc('month', p_month::timestamp) at time zone 'Europe/Madrid'
   and p.created_at < (date_trunc('month', p_month::timestamp) + interval '1 month') at time zone 'Europe/Madrid'
  where (select private.has_access())
    and u.status = 'activo' and u.profile_visible and u.title <> 'socio'
  group by u.id
  order by points desc, u.name;
$$;
grant execute on function private.ranking(date) to authenticated;

create function public.ranking(p_month date default null)
returns table (
  id uuid, name text, surname text, title public.user_title, department text,
  photo_path text, points int
)
language sql
stable
security invoker
set search_path = ''
as $$
  select * from private.ranking(coalesce(p_month, (now() at time zone 'Europe/Madrid')::date));
$$;
comment on function public.ranking(date) is 'Ranking de puntos del mes indicado (por defecto, el actual). Solo el equipo de Start.';
grant execute on function public.ranking(date) to authenticated;

-- =====================================================================
-- 8. Check-in: el socio escanea el QR del evento y suma puntos y sello al momento
-- =====================================================================
create function private.checkin(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_event public.events%rowtype;
  v_checkin uuid;
  v_stamp uuid;
  v_total int;
begin
  if v_uid is null or not private.has_access() then
    raise exception 'sin_acceso' using errcode = '42501', hint = 'Hace falta una membresía pagada y sin caducar.';
  end if;

  select * into v_event from public.events e
   where e.checkin_token = p_token and e.status = 'publicado';
  if not found then
    raise exception 'qr_no_valido' using errcode = 'P0001', hint = 'Este QR no es de ningún evento publicado.';
  end if;

  if now() < v_event.checkin_opens_at or now() > v_event.checkin_closes_at then
    raise exception 'checkin_cerrado' using errcode = 'P0001', hint = 'El check-in de este evento no está abierto.';
  end if;

  insert into public.checkins (user_id, event_id) values (v_uid, v_event.id)
  on conflict (user_id, event_id) do nothing
  returning id into v_checkin;

  select s.id into v_stamp from public.stamps s where s.event_id = v_event.id;

  if v_checkin is not null then
    if v_event.points > 0 then
      insert into public.points_ledger (user_id, delta, reason, checkin_id)
      values (v_uid, v_event.points, 'evento', v_checkin);
    end if;
    if v_stamp is not null then
      insert into public.user_stamps (user_id, stamp_id, checkin_id)
      values (v_uid, v_stamp, v_checkin)
      on conflict (user_id, stamp_id) do nothing;
    end if;
  end if;

  select coalesce(sum(p.delta), 0)::int into v_total from public.points_ledger p where p.user_id = v_uid;

  return jsonb_build_object(
    'is_new', v_checkin is not null,
    'event_id', v_event.id,
    'event_name', v_event.name,
    'points', case when v_checkin is not null then v_event.points else 0 end,
    'stamp_id', v_stamp,
    'total_points', v_total
  );
end;
$$;
grant execute on function private.checkin(text) to authenticated;

create function public.checkin(p_token text)
returns jsonb
language sql
security invoker
set search_path = ''
as $$
  select private.checkin(p_token);
$$;
comment on function public.checkin(text) is 'Check-in con el QR de un evento. Devuelve is_new, puntos sumados, sello y total. Errores: sin_acceso, qr_no_valido, checkin_cerrado.';
grant execute on function public.checkin(text) to authenticated;

-- El QR del evento, solo para la Junta.
create function private.event_qr(p_event uuid)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_token text;
begin
  if not private.is_junta() then
    raise exception 'solo_junta' using errcode = '42501';
  end if;
  select e.checkin_token into v_token from public.events e where e.id = p_event;
  return v_token;
end;
$$;
grant execute on function private.event_qr(uuid) to authenticated;

create function public.event_qr(p_event uuid)
returns text
language sql
stable
security invoker
set search_path = ''
as $$
  select private.event_qr(p_event);
$$;
comment on function public.event_qr(uuid) is 'Devuelve el token del QR de un evento. Solo la Junta.';
grant execute on function public.event_qr(uuid) to authenticated;

-- =====================================================================
-- 9. Moderación: la Junta borra un campo de un perfil y queda constancia
-- =====================================================================
create function private.moderate_profile(p_user uuid, p_field public.moderation_field, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
begin
  if not private.is_junta() then
    raise exception 'solo_junta' using errcode = '42501';
  end if;
  if length(trim(coalesce(p_reason, ''))) = 0 then
    raise exception 'falta_motivo' using errcode = 'P0001';
  end if;

  select case p_field
           when 'photo' then u.photo_path
           when 'linkedin' then u.linkedin
           when 'instagram' then u.instagram
           when 'other_link' then u.other_link
         end
    into v_old
    from public.users u where u.id = p_user
    for update;
  if not found then
    raise exception 'usuario_no_existe' using errcode = 'P0001';
  end if;

  update public.users u set
    photo_path = case when p_field = 'photo' then null else u.photo_path end,
    linkedin   = case when p_field = 'linkedin' then null else u.linkedin end,
    instagram  = case when p_field = 'instagram' then null else u.instagram end,
    other_link = case when p_field = 'other_link' then null else u.other_link end
  where u.id = p_user;

  insert into public.moderation_log (target_user_id, field, old_value, reason, moderator_id)
  values (p_user, p_field, v_old, trim(p_reason), (select auth.uid()));
end;
$$;
grant execute on function private.moderate_profile(uuid, public.moderation_field, text) to authenticated;

create function public.moderate_profile(p_user uuid, p_field public.moderation_field, p_reason text)
returns void
language sql
security invoker
set search_path = ''
as $$
  select private.moderate_profile(p_user, p_field, p_reason);
$$;
comment on function public.moderate_profile(uuid, public.moderation_field, text) is 'La Junta borra la foto o un enlace de un perfil. Queda registrado en moderation_log con su motivo.';
grant execute on function public.moderate_profile(uuid, public.moderation_field, text) to authenticated;
