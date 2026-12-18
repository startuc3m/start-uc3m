-- Correo visible en el directorio solo si la persona lo activa.
-- Por defecto está apagado: nadie enseña su correo hasta que lo elige en Ajustes.

alter table public.users
  add column show_email boolean not null default false;

comment on column public.users.show_email is
  'Si es true, el correo aparece en el directorio (vista profiles) para los socios con acceso. Lo cambia la propia persona en Ajustes.';

-- El directorio gana la columna email. Cambia el tipo de lo que devuelve la función,
-- así que hay que rehacer la vista y la función.
drop view public.profiles;
drop function private.directory();

create function private.directory()
returns table (
  id uuid, name text, surname text, title public.user_title, department text,
  university_id integer, degree text, course_year smallint, photo_path text, bio text,
  looking text, interests text[], cv_path text, linkedin text, instagram text, web text,
  other_link text, personality public.personality_type, email text, points integer,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select u.id, u.name, u.surname, u.title, u.department, u.university_id, u.degree, u.course_year,
    u.photo_path, u.bio, u.looking, u.interests, u.cv_path, u.linkedin, u.instagram, u.web,
    u.other_link, u.personality,
    case when u.show_email or u.id = (select auth.uid()) then u.email end,
    coalesce((select sum(p.delta) from public.points_ledger p where p.user_id = u.id), 0)::int,
    u.created_at
  from public.users u
  where u.status = 'activo'
    and (select private.has_access())
    and (u.id = (select auth.uid()) or (u.profile_visible and private.user_has_access(u.id)));
$$;

comment on function private.directory() is
  'Directorio de socios con acceso y perfil visible. El correo solo sale si la persona activó show_email (o si es la propia persona).';
revoke all on function private.directory() from public, anon;
grant execute on function private.directory() to authenticated;

create view public.profiles with (security_invoker = true) as
  select id, name, surname, title, department, university_id, degree, course_year, photo_path,
    bio, looking, interests, cv_path, linkedin, instagram, web, other_link, personality, email,
    points, created_at
  from private.directory();

comment on view public.profiles is
  'Directorio: perfiles visibles (y el propio) con columnas seguras, CV y puntos totales. Solo para socios con acceso. Nunca incluye teléfono; el correo solo si la persona activó show_email.';
revoke all on public.profiles from public, anon;
grant select on public.profiles to authenticated;
