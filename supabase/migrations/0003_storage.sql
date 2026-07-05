-- ============================================================================
-- 0003_storage.sql — Storage buckets + policies
--   assets    : logo, QR codes, posters (public read)
--   headshots : people photos (public read)
-- Writes (upload/update/delete) restricted to officers.
-- ============================================================================

insert into storage.buckets (id, name, public)
values ('assets', 'assets', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('headshots', 'headshots', true)
on conflict (id) do nothing;

-- Public read for both buckets.
drop policy if exists storage_public_read on storage.objects;
create policy storage_public_read on storage.objects for select
  using (bucket_id in ('assets', 'headshots'));

-- Officer-only writes.
drop policy if exists storage_officer_insert on storage.objects;
create policy storage_officer_insert on storage.objects for insert
  with check (bucket_id in ('assets', 'headshots') and public.is_officer());

drop policy if exists storage_officer_update on storage.objects;
create policy storage_officer_update on storage.objects for update
  using (bucket_id in ('assets', 'headshots') and public.is_officer());

drop policy if exists storage_officer_delete on storage.objects;
create policy storage_officer_delete on storage.objects for delete
  using (bucket_id in ('assets', 'headshots') and public.is_officer());
