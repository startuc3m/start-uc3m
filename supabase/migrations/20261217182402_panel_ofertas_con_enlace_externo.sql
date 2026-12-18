-- Panel de socios · Start UC3M
-- Migración 4: las ofertas enlazan fuera; el panel no es una herramienta para empresas.
-- Decisión 0008: quien recibe una oferta (normalmente alguien de la Junta) la publica con su
-- enlace, y los socios van a esa web o escriben a ese correo. El autor no ve quién se interesó
-- ni ningún CV, y no se le avisa por correo. «Me interesa» queda como marcador personal.

-- Dónde se solicita la oferta: una web o un correo.
alter table public.offers
  add column apply_url text
  constraint offers_apply_url_format check (apply_url ~ '^(https://|mailto:)');
comment on column public.offers.apply_url is 'Dónde se solicita la oferta: una web (https://) o un correo (mailto:).';

-- Ya no se avisa al autor.
alter table public.offer_interests drop column notified_at;
comment on table public.offer_interests is '«Me interesa»: marcador personal de cada socio. Nadie más ve quién se interesó; solo el recuento.';

-- Cada uno ve solo sus propios «me interesa».
drop policy offer_interests_select on public.offer_interests;
create policy offer_interests_select on public.offer_interests for select to authenticated
  using (user_id = (select auth.uid()));
