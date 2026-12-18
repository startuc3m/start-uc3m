-- Panel de socios · Start UC3M
-- Migración 3: quien tiene la membresía caducada deja de salir en el directorio y en el ranking.
-- Antes bastaba con tener el perfil visible; ahora además hay que tener acceso vigente.

create function private.user_has_access(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.users u
    where u.id = p_user and u.status = 'activo'
      and (
        u.role = 'junta'
        or exists (
          select 1 from public.memberships m
          where m.user_id = u.id and m.status = 'pagada' and m.expires_at >= current_date
        )
      )
  );
$$;
comment on function private.user_has_access(uuid) is 'true si esa persona tiene acceso vigente al panel.';
revoke all on function private.user_has_access(uuid) from public, anon;
grant execute on function private.user_has_access(uuid) to authenticated;

create or replace function private.is_visible(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.users u
    where u.id = p_user and u.profile_visible and u.status = 'activo'
  ) and private.user_has_access(p_user);
$$;

create or replace function private.directory()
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
    and (select private.has_access())
    and (u.id = (select auth.uid()) or (u.profile_visible and private.user_has_access(u.id)));
$$;

create or replace function private.ranking(p_month date)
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
    and private.user_has_access(u.id)
  group by u.id
  order by points desc, u.name;
$$;
