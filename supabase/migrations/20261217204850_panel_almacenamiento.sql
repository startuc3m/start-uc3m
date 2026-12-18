-- Panel de socios · Start UC3M
-- Migración 7: almacenamiento (Supabase Storage). Tres espacios y sus permisos.
--
--   photos    público   imágenes que se enseñan en la app
--                       users/<id de usuario>/…   foto de perfil (la sube su dueño)
--                       events/… stamps/… companies/… offers/…   (las sube la Junta)
--   cvs       privado   <id de usuario>/…   CV en PDF. Lo sube su dueño; lo abre cualquier socio
--                       con acceso si el perfil es visible (decisión 0009).
--   receipts  privado   <id de usuario>/…   recibos de la cuota. Los escribe el servidor;
--                       los lee su dueño y la Junta.
--
-- «Público» significa que quien tenga la dirección exacta del archivo puede verlo sin sesión.
-- No se puede listar el contenido sin permiso. En los privados, el front pide una URL firmada.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('photos', 'photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('cvs', 'cvs', false, 5242880, array['application/pdf']),
  ('receipts', 'receipts', false, 2097152, array['application/pdf'])
on conflict (id) do nothing;

-- ¿Puede quien llama abrir el CV que cuelga de esta carpeta (= id de su dueño)?
create function private.cv_readable(p_owner text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select private.has_access()) and (
    p_owner = (select auth.uid())::text
    or (select private.is_junta())
    or exists (
      select 1 from public.users u
      where u.id::text = p_owner and u.profile_visible and u.status = 'activo'
        and private.user_has_access(u.id)
    )
  );
$$;
comment on function private.cv_readable(text) is 'true si quien llama puede abrir el CV de esa persona: es el suyo, es de la Junta, o el perfil es visible y ambos tienen acceso.';
revoke all on function private.cv_readable(text) from public, anon;
grant execute on function private.cv_readable(text) to authenticated;

-- ---------- photos ----------
-- Cada socio gestiona su carpeta users/<su id>/. Hacen falta select + insert + update para reemplazar.
create policy photos_own_select on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = 'users'
    and (storage.foldername(name))[2] = (select auth.uid())::text);
create policy photos_own_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = 'users'
    and (storage.foldername(name))[2] = (select auth.uid())::text and (select private.has_access()));
create policy photos_own_update on storage.objects for update to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = 'users'
    and (storage.foldername(name))[2] = (select auth.uid())::text)
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = 'users'
    and (storage.foldername(name))[2] = (select auth.uid())::text and (select private.has_access()));
create policy photos_own_delete on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = 'users'
    and (storage.foldername(name))[2] = (select auth.uid())::text);

-- La Junta gestiona todo el espacio de fotos (eventos, sellos, empresas, ofertas y moderación de perfiles).
create policy photos_junta_select on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (select private.is_junta()));
create policy photos_junta_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (select private.is_junta()));
create policy photos_junta_update on storage.objects for update to authenticated
  using (bucket_id = 'photos' and (select private.is_junta()))
  with check (bucket_id = 'photos' and (select private.is_junta()));
create policy photos_junta_delete on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and (select private.is_junta()));

-- ---------- cvs ----------
create policy cvs_select on storage.objects for select to authenticated
  using (bucket_id = 'cvs' and private.cv_readable((storage.foldername(name))[1]));
create policy cvs_own_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'cvs' and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select private.has_access()));
create policy cvs_own_update on storage.objects for update to authenticated
  using (bucket_id = 'cvs' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'cvs' and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select private.has_access()));
create policy cvs_own_delete on storage.objects for delete to authenticated
  using (bucket_id = 'cvs' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ---------- receipts ---------- (solo lectura desde la app; los escribe el servidor)
create policy receipts_select on storage.objects for select to authenticated
  using (bucket_id = 'receipts'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or (select private.is_junta())));
