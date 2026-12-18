-- Panel de socios · Start UC3M
-- Migración 5: el CV es información general del perfil.
-- Decisión 0009: subir el CV es opcional; quien lo sube lo enseña a los demás socios con acceso,
-- igual que el resto de su perfil visible. Teléfono y correo siguen siendo privados.

drop view public.profiles;
drop function private.directory();

create function private.directory()
returns table (
  id uuid, name text, surname text, title public.user_title, department text,
  university_id int, degree text, course_year smallint, photo_path text, bio text,
  looking text, interests text[], cv_path text, linkedin text, instagram text, web text,
  other_link text, personality public.personality_type, points int, created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select u.id, u.name, u.surname, u.title, u.department, u.university_id, u.degree, u.course_year,
    u.photo_path, u.bio, u.looking, u.interests, u.cv_path, u.linkedin, u.instagram, u.web,
    u.other_link, u.personality,
    coalesce((select sum(p.delta) from public.points_ledger p where p.user_id = u.id), 0)::int,
    u.created_at
  from public.users u
  where u.status = 'activo'
    and (select private.has_access())
    and (u.id = (select auth.uid()) or (u.profile_visible and private.user_has_access(u.id)));
$$;
revoke all on function private.directory() from public, anon;
grant execute on function private.directory() to authenticated;

create view public.profiles with (security_invoker = true) as
  select * from private.directory();
comment on view public.profiles is 'Directorio: perfiles visibles (y el propio) con columnas seguras, CV y puntos totales. Solo para socios con acceso. No incluye teléfono ni correo.';
revoke all on public.profiles from anon;
grant select on public.profiles to authenticated;
