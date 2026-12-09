create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null unique,
  caption text,
  alt_text text not null default '',
  width integer not null check (width > 0),
  height integer not null check (height > 0),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);

alter table public.gallery_images enable row level security;

revoke all on table public.gallery_images from public, anon, authenticated;
grant select (id, storage_path, caption, alt_text, width, height, sort_order, created_at)
on table public.gallery_images to anon, authenticated;
grant insert, update, delete on table public.gallery_images to authenticated;

drop policy if exists "Gallery images are publicly readable" on public.gallery_images;
create policy "Gallery images are publicly readable"
on public.gallery_images for select
to anon, authenticated
using (true);

drop policy if exists "Admins can add gallery images" on public.gallery_images;
create policy "Admins can add gallery images"
on public.gallery_images for insert
to authenticated
with check (public.is_admin() and created_by = auth.uid());

drop policy if exists "Admins can update gallery images" on public.gallery_images;
create policy "Admins can update gallery images"
on public.gallery_images for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admins can delete gallery images" on public.gallery_images;
create policy "Admins can delete gallery images"
on public.gallery_images for delete
to authenticated
using (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'gallery',
  'gallery',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Gallery admins can upload images" on storage.objects;
create policy "Gallery admins can upload images"
on storage.objects for insert
to authenticated
with check (bucket_id = 'gallery' and public.is_admin());

drop policy if exists "Gallery admins can update images" on storage.objects;
create policy "Gallery admins can update images"
on storage.objects for update
to authenticated
using (bucket_id = 'gallery' and public.is_admin())
with check (bucket_id = 'gallery' and public.is_admin());

drop policy if exists "Gallery admins can delete images" on storage.objects;
create policy "Gallery admins can delete images"
on storage.objects for delete
to authenticated
using (bucket_id = 'gallery' and public.is_admin());

create or replace function public.reorder_gallery_images(image_ids uuid[])
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  gallery_count bigint;
  requested_count bigint;
begin
  if not public.is_admin() then
    raise exception using errcode = '42501', message = 'Admin access required.';
  end if;

  select count(id) into gallery_count from public.gallery_images;
  select count(distinct requested.id)
  into requested_count
  from unnest(image_ids) as requested(id);

  if coalesce(cardinality(image_ids), 0) <> gallery_count
    or coalesce(requested_count, 0) <> gallery_count
    or exists (
      select 1
      from unnest(image_ids) as requested(id)
      left join public.gallery_images as image on image.id = requested.id
      where image.id is null
    )
  then
    raise exception using errcode = '22023', message = 'The gallery order is incomplete or invalid.';
  end if;

  update public.gallery_images as image
  set sort_order = requested.position::integer - 1
  from unnest(image_ids) with ordinality as requested(id, position)
  where image.id = requested.id;
end;
$$;

revoke all on function public.reorder_gallery_images(uuid[]) from public, anon;
grant execute on function public.reorder_gallery_images(uuid[]) to authenticated;
