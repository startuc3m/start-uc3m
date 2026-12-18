-- Enlaces del perfil: solo formatos seguros.
-- Los enlaces de un socio se pintan como enlace en el perfil y en el directorio que ven los demás.
-- Sin estas restricciones, alguien podría guardar un «javascript:…» que se ejecutara al hacer clic.
-- Los vacíos (null) siguen permitidos. Antes de guardar, el formulario añade https:// y quita la @
-- de Instagram; las mismas reglas están en src/panel/demo/links.js.

-- Una cadena vacía no es «sin enlace» para un check: se pasa a null antes de añadirlos.
update public.users set linkedin = null where btrim(linkedin) = '';
update public.users set instagram = null where btrim(instagram) = '';
update public.users set web = null where btrim(web) = '';
update public.users set other_link = null where btrim(other_link) = '';

alter table public.users
  add constraint users_linkedin_format check (linkedin ~ '^https://(www\.)?linkedin\.com/'),
  add constraint users_instagram_format check (instagram ~ '^[A-Za-z0-9._]{1,30}$'),
  add constraint users_web_format check (web ~ '^https://'),
  add constraint users_other_link_format check (other_link ~ '^https://');
