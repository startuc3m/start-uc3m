-- Panel de socios · Start UC3M
-- Migración 6: la lista de WhatsApp guarda la etiqueta que le corresponde a cada teléfono.
-- Cuando esa persona se dé de alta con ese teléfono, entra ya con su etiqueta (y, por tanto,
-- con su rol: socio y starter cuentan como socio; responsable y junta, como junta).
-- Ojo: un teléfono con etiqueta de junta o responsable concede permisos de Junta al darse de alta.

alter table public.whatsapp_migration
  add column title public.user_title not null default 'socio',
  add column department text;

comment on column public.whatsapp_migration.title is 'Etiqueta que recibirá esta persona al darse de alta. junta y responsable conceden permisos de Junta.';
comment on column public.whatsapp_migration.department is 'Departamento de Start, si es del equipo. Solo informativo.';
comment on table public.whatsapp_migration is 'Temporal: personas de los grupos de WhatsApp pendientes de darse de alta, con la etiqueta que les corresponde. Datos personales: no se incluyen en seed.sql ni en el repositorio. Se borra al terminar la migración.';
