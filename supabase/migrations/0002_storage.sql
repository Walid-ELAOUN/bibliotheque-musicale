-- ============================================================================
-- Supabase Storage — buckets + politiques d'accès
-- À exécuter après 0001_init.sql.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Buckets
-- ---------------------------------------------------------------------------
-- Les deux buckets sont publics en lecture (lecture des paroles et des
-- photos par les membres, sans compte). Les écritures restent réservées
-- aux administrateurs via les politiques ci-dessous.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'artist-images',
    'artist-images',
    true,
    5 * 1024 * 1024,
    array['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'song-pdfs',
    'song-pdfs',
    true,
    25 * 1024 * 1024,
    array['application/pdf']
  )
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- ---------------------------------------------------------------------------
-- Lecture publique
-- ---------------------------------------------------------------------------

drop policy if exists "Public read artist images" on storage.objects;
create policy "Public read artist images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'artist-images');

drop policy if exists "Public read song pdfs" on storage.objects;
create policy "Public read song pdfs"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'song-pdfs');

-- ---------------------------------------------------------------------------
-- Écriture administrateur
-- ---------------------------------------------------------------------------

drop policy if exists "Admins upload artist images" on storage.objects;
create policy "Admins upload artist images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'artist-images' and public.is_admin());

drop policy if exists "Admins update artist images" on storage.objects;
create policy "Admins update artist images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'artist-images' and public.is_admin())
  with check (bucket_id = 'artist-images' and public.is_admin());

drop policy if exists "Admins delete artist images" on storage.objects;
create policy "Admins delete artist images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'artist-images' and public.is_admin());

drop policy if exists "Admins upload song pdfs" on storage.objects;
create policy "Admins upload song pdfs"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'song-pdfs' and public.is_admin());

drop policy if exists "Admins update song pdfs" on storage.objects;
create policy "Admins update song pdfs"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'song-pdfs' and public.is_admin())
  with check (bucket_id = 'song-pdfs' and public.is_admin());

drop policy if exists "Admins delete song pdfs" on storage.objects;
create policy "Admins delete song pdfs"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'song-pdfs' and public.is_admin());
