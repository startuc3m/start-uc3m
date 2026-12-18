-- Panel de socios · Start UC3M
-- Migración 1: tipos, las 15 tablas, índices y RLS activado.
-- Referencia: docs/panel-modelo.md. Los permisos (políticas y funciones) van en la migración 2.
-- Con RLS activado y sin políticas, ninguna tabla es legible desde la API todavía.

create schema if not exists private;
comment on schema private is 'Funciones internas del panel. No se expone en la API.';

-- ---------- Tipos ----------
create type public.user_role as enum ('socio', 'junta');
create type public.user_title as enum ('socio', 'starter', 'responsable', 'junta');
create type public.user_status as enum ('activo', 'baja');
create type public.personality_type as enum (
  'INTJ','INTP','ENTJ','ENTP','INFJ','INFP','ENFJ','ENFP',
  'ISTJ','ISFJ','ESTJ','ESFJ','ISTP','ISFP','ESTP','ESFP');
create type public.membership_plan as enum ('estandar', 'starter');
create type public.membership_status as enum ('reservada', 'pagada', 'caducada', 'reembolsada');
create type public.event_status as enum ('borrador', 'publicado', 'cancelado');
create type public.points_reason as enum ('evento', 'ajuste_junta', 'canje');
create type public.moderation_field as enum ('photo', 'linkedin', 'instagram', 'other_link');
create type public.offer_kind as enum ('practicas', 'proyecto', 'voluntariado', 'hackathon', 'beca');
create type public.offer_status as enum ('borrador', 'publicada', 'cerrada');

-- ---------- updated_at automático ----------
create function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------- Token aleatorio para los QR (244 bits) ----------
create function private.random_token()
returns text
language sql
volatile
set search_path = ''
as $$
  select replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
$$;

-- =====================================================================
-- Persona y pago
-- =====================================================================

create table public.universities (
  id int generated always as identity primary key,
  name text not null unique,
  short_name text,
  active boolean not null default true
);
comment on table public.universities is 'Catálogo de universidades.';

create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  member_number int unique,
  role public.user_role not null default 'socio',
  title public.user_title not null default 'socio',
  department text,
  name text not null,
  surname text not null,
  email text not null unique,
  phone text not null unique,
  university_id int references public.universities (id),
  degree text not null,
  course_year smallint check (course_year between 1 and 6),
  photo_path text,
  bio text,
  looking text,
  interests text[] not null default '{}',
  cv_path text,
  linkedin text,
  instagram text,
  web text,
  other_link text,
  personality public.personality_type,
  profile_visible boolean not null default false,
  privacy_accepted_at timestamptz not null,
  privacy_version text not null,
  marketing_opt_in boolean not null default false,
  status public.user_status not null default 'activo',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- La etiqueta visible y el rol de permisos tienen que casar:
  -- socio y starter cuentan como socio; responsable y junta, como junta.
  constraint users_title_matches_role check (
    (title in ('socio', 'starter') and role = 'socio')
    or (title in ('responsable', 'junta') and role = 'junta')
  ),
  constraint users_phone_format check (phone ~ '^\+[0-9]{8,15}$')
);
comment on table public.users is 'Perfil del socio. id = auth.users.id. role decide permisos; title es la etiqueta visible.';
create index users_university_id_idx on public.users (university_id);
create index users_visible_idx on public.users (profile_visible) where profile_visible;
create trigger users_set_updated_at before update on public.users
  for each row execute function private.set_updated_at();

create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  academic_year text not null check (academic_year ~ '^[0-9]{4}-[0-9]{2}$'),
  plan public.membership_plan not null,
  tier text,
  amount_cents int not null check (amount_cents >= 0),
  currency text not null default 'EUR',
  payment_method text,
  status public.membership_status not null default 'reservada',
  reserved_until timestamptz,
  paid_at timestamptz,
  expires_at date,
  stripe_checkout_session_id text unique,
  stripe_payment_intent_id text unique,
  receipt_path text,
  created_at timestamptz not null default now(),
  constraint memberships_one_per_year unique (user_id, academic_year),
  constraint memberships_paid_has_dates check (
    status <> 'pagada' or (paid_at is not null and expires_at is not null)
  )
);
comment on table public.memberships is 'Copia del pago de Neon: una fila por curso pagado. Da acceso al panel mientras esté pagada y sin caducar.';
create index memberships_access_idx on public.memberships (user_id, expires_at) where status = 'pagada';

create table public.user_qr_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  token text not null unique default private.random_token(),
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);
comment on table public.user_qr_tokens is 'QR personal del carné. Identifica al socio; no da puntos.';
-- Como mucho un QR activo por persona.
create unique index user_qr_tokens_one_active_idx on public.user_qr_tokens (user_id) where revoked_at is null;

create table public.moderation_log (
  id bigint generated always as identity primary key,
  target_user_id uuid not null references public.users (id) on delete cascade,
  field public.moderation_field not null,
  old_value text,
  reason text not null check (length(trim(reason)) > 0),
  moderator_id uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now()
);
comment on table public.moderation_log is 'Lo que la Junta borra de un perfil, con su motivo. Solo se añade.';
create index moderation_log_target_idx on public.moderation_log (target_user_id);
create index moderation_log_moderator_idx on public.moderation_log (moderator_id);

create table public.whatsapp_migration (
  phone text primary key check (phone ~ '^\+[0-9]{8,15}$'),
  name text,
  group_name text,
  invited_at timestamptz,
  user_id uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now()
);
comment on table public.whatsapp_migration is 'Temporal: personas de los grupos de WhatsApp pendientes de darse de alta. Se borra al terminar.';
create index whatsapp_migration_user_idx on public.whatsapp_migration (user_id);

-- =====================================================================
-- Eventos y recompensas
-- =====================================================================

create table public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  description text,
  type text,
  status public.event_status not null default 'borrador',
  creator_id uuid references public.users (id) on delete set null,
  points int not null default 0 check (points >= 0),
  date_start timestamptz not null,
  date_end timestamptz,
  checkin_opens_at timestamptz not null,
  checkin_closes_at timestamptz not null,
  checkin_token text not null unique default private.random_token(),
  members_only boolean not null default false,
  capacity int check (capacity > 0),
  place text,
  place_link text,
  price_label text,
  ticket_url text,
  photo_promo_path text,
  photos_link text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint events_dates_order check (date_end is null or date_end >= date_start),
  constraint events_checkin_window check (checkin_closes_at > checkin_opens_at)
);
comment on table public.events is 'Eventos. checkin_token es el QR que la Junta enseña en la puerta.';
create index events_creator_idx on public.events (creator_id);
create index events_published_date_idx on public.events (date_start) where status = 'publicado';
create trigger events_set_updated_at before update on public.events
  for each row execute function private.set_updated_at();

create table public.checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  event_id uuid not null references public.events (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint checkins_one_per_event unique (user_id, event_id)
);
comment on table public.checkins is 'Asistencias: una fila cada vez que un socio escanea el QR de un evento. Solo se escribe desde la función checkin().';
create index checkins_event_idx on public.checkins (event_id);

create table public.points_ledger (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.users (id) on delete cascade,
  delta int not null check (delta <> 0),
  reason public.points_reason not null,
  checkin_id uuid unique references public.checkins (id) on delete cascade,
  note text,
  created_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint points_ledger_adjust_needs_note check (
    reason <> 'ajuste_junta' or length(trim(coalesce(note, ''))) > 0
  ),
  constraint points_ledger_event_needs_checkin check (
    reason <> 'evento' or checkin_id is not null
  )
);
comment on table public.points_ledger is 'Movimientos de puntos. El saldo de una persona es la suma de delta; no se guarda un total aparte.';
create index points_ledger_user_idx on public.points_ledger (user_id, created_at);
create index points_ledger_created_by_idx on public.points_ledger (created_by);

create table public.stamps (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  image_path text,
  event_id uuid unique references public.events (id) on delete set null,
  created_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now()
);
comment on table public.stamps is 'Sellos. Un evento tiene como mucho uno.';
create index stamps_created_by_idx on public.stamps (created_by);

create table public.user_stamps (
  user_id uuid not null references public.users (id) on delete cascade,
  stamp_id uuid not null references public.stamps (id) on delete cascade,
  checkin_id uuid references public.checkins (id) on delete set null,
  awarded_by uuid references public.users (id) on delete set null,
  awarded_at timestamptz not null default now(),
  primary key (user_id, stamp_id)
);
comment on table public.user_stamps is 'Quién tiene cada sello. checkin_id nulo = lo dio la Junta a mano.';
create index user_stamps_stamp_idx on public.user_stamps (stamp_id);
create index user_stamps_checkin_idx on public.user_stamps (checkin_id);
create index user_stamps_awarded_by_idx on public.user_stamps (awarded_by);

-- =====================================================================
-- Ofertas y comunidad
-- =====================================================================

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  logo_path text,
  color text check (color ~ '^#[0-9a-fA-F]{6}$'),
  created_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now()
);
comment on table public.companies is 'Empresas que aparecen en las ofertas.';
create index companies_created_by_idx on public.companies (created_by);

create table public.offers (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete restrict,
  author_id uuid references public.users (id) on delete set null,
  title text not null,
  kind public.offer_kind not null,
  description text not null,
  place text,
  duration text,
  hours text,
  pay text,
  cover_path text,
  closes_at date not null,
  status public.offer_status not null default 'borrador',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.offers is 'Oportunidades: prácticas, proyectos, voluntariado, hackathons y becas.';
create index offers_company_idx on public.offers (company_id);
create index offers_author_idx on public.offers (author_id);
create index offers_published_idx on public.offers (closes_at) where status = 'publicada';
create trigger offers_set_updated_at before update on public.offers
  for each row execute function private.set_updated_at();

create table public.offer_interests (
  offer_id uuid not null references public.offers (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  notified_at timestamptz,
  primary key (offer_id, user_id)
);
comment on table public.offer_interests is '«Me interesa»: quién se ha interesado por cada oferta.';
create index offer_interests_user_idx on public.offer_interests (user_id);

create table public.startups (
  id uuid primary key default gen_random_uuid(),
  founder_id uuid not null references public.users (id) on delete cascade,
  name text not null,
  pitch text,
  sector text,
  tag text,
  color text check (color ~ '^#[0-9a-fA-F]{6}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.startups is 'Startups de socios. Un socio puede tener varias.';
create index startups_founder_idx on public.startups (founder_id);
create trigger startups_set_updated_at before update on public.startups
  for each row execute function private.set_updated_at();

-- =====================================================================
-- RLS activado en todo. Sin políticas todavía: nadie lee ni escribe desde la API.
-- =====================================================================
alter table public.universities enable row level security;
alter table public.users enable row level security;
alter table public.memberships enable row level security;
alter table public.user_qr_tokens enable row level security;
alter table public.moderation_log enable row level security;
alter table public.whatsapp_migration enable row level security;
alter table public.events enable row level security;
alter table public.checkins enable row level security;
alter table public.points_ledger enable row level security;
alter table public.stamps enable row level security;
alter table public.user_stamps enable row level security;
alter table public.companies enable row level security;
alter table public.offers enable row level security;
alter table public.offer_interests enable row level security;
alter table public.startups enable row level security;
