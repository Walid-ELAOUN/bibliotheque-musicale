-- ============================================================================
-- Bibliothèque musicale — schéma initial
-- À exécuter dans le SQL Editor de Supabase (ou via `supabase db push`).
-- ============================================================================

create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

-- ---------------------------------------------------------------------------
-- Fonctions utilitaires
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Slug ASCII de secours. L'application fournit déjà des slugs translittérés :
-- cette fonction sert de filet de sécurité pour les imports SQL directs.
create or replace function public.slugify(value text)
returns text
language sql
immutable
as $$
  select trim(
    both '-' from regexp_replace(
      lower(
        translate(
          coalesce(value, ''),
          'àáâãäåçèéêëìíîïñòóôõöùúûüýÿÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖÙÚÛÜÝŸ',
          'aaaaaaceeeeiiiinooooouuuuyyAAAAAACEEEEIIIINOOOOOUUUUYY'
        )
      ),
      '[^a-z0-9]+',
      '-',
      'g'
    )
  );
$$;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.artists (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (char_length(btrim(name)) between 1 and 160),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  image_url     text,
  description   text check (description is null or char_length(description) <= 2000),
  display_order integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists public.songs (
  id                uuid primary key default gen_random_uuid(),
  artist_id         uuid not null references public.artists(id) on delete cascade,
  title             text not null check (char_length(btrim(title)) between 1 and 200),
  slug              text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  pdf_path          text not null check (char_length(btrim(pdf_path)) > 0),
  pdf_original_name text,
  views_count       integer not null default 0 check (views_count >= 0),
  display_order     integer not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  role       text not null default 'member' check (role in ('admin', 'member')),
  created_at timestamptz not null default now()
);

-- Réglages du club (une seule ligne, id = 1).
create table if not exists public.settings (
  id               smallint primary key default 1 check (id = 1),
  club_name        text not null default 'رستوميات' check (char_length(btrim(club_name)) between 1 and 120),
  tagline          text not null default 'Bibliothèque musicale' check (char_length(tagline) <= 160),
  site_description text check (site_description is null or char_length(site_description) <= 500),
  public_url       text,
  logo_url         text,
  updated_at       timestamptz not null default now()
);

insert into public.settings (id)
values (1)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Index
-- ---------------------------------------------------------------------------

create index if not exists artists_display_order_idx
  on public.artists (display_order, name);

create index if not exists artists_name_trgm_idx
  on public.artists using gin (name gin_trgm_ops);

create index if not exists songs_artist_id_idx
  on public.songs (artist_id);

create index if not exists songs_display_order_idx
  on public.songs (display_order, title);

create index if not exists songs_created_at_idx
  on public.songs (created_at desc);

create index if not exists songs_views_count_idx
  on public.songs (views_count desc);

create index if not exists songs_title_trgm_idx
  on public.songs using gin (title gin_trgm_ops);

-- ---------------------------------------------------------------------------
-- Slugs automatiques et uniques
-- ---------------------------------------------------------------------------

-- Renvoie un slug unique en ajoutant -2, -3… si nécessaire.
create or replace function public.ensure_artist_slug()
returns trigger
language plpgsql
as $$
declare
  base      text;
  candidate text;
  suffix    integer := 1;
begin
  if new.slug is null
     or btrim(new.slug) = ''
     or (tg_op = 'UPDATE' and new.name is distinct from old.name and new.slug = old.slug) then
    base := nullif(public.slugify(new.name), '');
    if base is null then
      base := 'artiste-' || left(replace(new.id::text, '-', ''), 8);
    end if;
    new.slug := base;
  end if;

  candidate := new.slug;
  while exists (
    select 1 from public.artists
    where slug = candidate and id is distinct from new.id
  ) loop
    suffix := suffix + 1;
    candidate := new.slug || '-' || suffix;
  end loop;
  new.slug := candidate;

  return new;
end;
$$;

create or replace function public.ensure_song_slug()
returns trigger
language plpgsql
as $$
declare
  base      text;
  candidate text;
  suffix    integer := 1;
begin
  if new.slug is null
     or btrim(new.slug) = ''
     or (tg_op = 'UPDATE' and new.title is distinct from old.title and new.slug = old.slug) then
    base := nullif(public.slugify(new.title), '');
    if base is null then
      base := 'chanson-' || left(replace(new.id::text, '-', ''), 8);
    end if;
    new.slug := base;
  end if;

  candidate := new.slug;
  while exists (
    select 1 from public.songs
    where slug = candidate and id is distinct from new.id
  ) loop
    suffix := suffix + 1;
    candidate := new.slug || '-' || suffix;
  end loop;
  new.slug := candidate;

  return new;
end;
$$;

drop trigger if exists artists_slug on public.artists;
create trigger artists_slug
  before insert or update of name, slug on public.artists
  for each row execute function public.ensure_artist_slug();

drop trigger if exists songs_slug on public.songs;
create trigger songs_slug
  before insert or update of title, slug on public.songs
  for each row execute function public.ensure_song_slug();

drop trigger if exists artists_updated_at on public.artists;
create trigger artists_updated_at
  before update on public.artists
  for each row execute function public.set_updated_at();

drop trigger if exists songs_updated_at on public.songs;
create trigger songs_updated_at
  before update on public.songs
  for each row execute function public.set_updated_at();

drop trigger if exists settings_updated_at on public.settings;
create trigger settings_updated_at
  before update on public.settings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Profil automatique à la création d'un compte Auth (rôle « member »)
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role)
  values (new.id, 'member')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Helpers sécurisés
-- ---------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- Incrément atomique du compteur de consultations.
create or replace function public.increment_song_views(p_song_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.songs
  set views_count = views_count + 1
  where id = p_song_id;
$$;

revoke all on function public.increment_song_views(uuid) from public;
grant execute on function public.increment_song_views(uuid) to anon, authenticated, service_role;

-- Statistiques du tableau de bord en une seule requête.
create or replace function public.get_library_stats()
returns table (artists_count bigint, songs_count bigint, views_total bigint)
language sql
stable
security definer
set search_path = public
as $$
  select
    (select count(*) from public.artists),
    (select count(*) from public.songs),
    (select coalesce(sum(views_count), 0) from public.songs);
$$;

revoke all on function public.get_library_stats() from public;
grant execute on function public.get_library_stats() to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.artists enable row level security;
alter table public.songs enable row level security;
alter table public.profiles enable row level security;
alter table public.settings enable row level security;

-- Lecture publique de la bibliothèque.
drop policy if exists "Artists are publicly readable" on public.artists;
create policy "Artists are publicly readable"
  on public.artists for select
  to anon, authenticated
  using (true);

drop policy if exists "Songs are publicly readable" on public.songs;
create policy "Songs are publicly readable"
  on public.songs for select
  to anon, authenticated
  using (true);

drop policy if exists "Settings are publicly readable" on public.settings;
create policy "Settings are publicly readable"
  on public.settings for select
  to anon, authenticated
  using (true);

-- Écriture réservée aux administrateurs (vérifiés en base).
drop policy if exists "Admins can insert artists" on public.artists;
create policy "Admins can insert artists"
  on public.artists for insert to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update artists" on public.artists;
create policy "Admins can update artists"
  on public.artists for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete artists" on public.artists;
create policy "Admins can delete artists"
  on public.artists for delete to authenticated
  using (public.is_admin());

drop policy if exists "Admins can insert songs" on public.songs;
create policy "Admins can insert songs"
  on public.songs for insert to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update songs" on public.songs;
create policy "Admins can update songs"
  on public.songs for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete songs" on public.songs;
create policy "Admins can delete songs"
  on public.songs for delete to authenticated
  using (public.is_admin());

-- Profils : chacun lit le sien, les admins lisent tout. Aucune écriture
-- autorisée depuis le client (le rôle est attribué uniquement en SQL).
drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "Admins can read all profiles" on public.profiles;
create policy "Admins can read all profiles"
  on public.profiles for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can update settings" on public.settings;
create policy "Admins can update settings"
  on public.settings for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Droits de table (RLS filtre ensuite les lignes).
grant select on public.artists, public.songs, public.settings to anon, authenticated;
grant insert, update, delete on public.artists, public.songs to authenticated;
grant select on public.profiles to authenticated;
grant update on public.settings to authenticated;
grant all on public.artists, public.songs, public.profiles, public.settings to service_role;
