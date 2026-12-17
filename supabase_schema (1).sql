-- Run this SQL in your Supabase SQL Editor to set up NileSongs.com (including District support)

create table if not exists public.tracks (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  artist text not null,
  region text not null default 'West Nile',
  district text default '',
  genre text not null default 'Afrobeat',
  media_type text not null default 'audio',
  media_url text not null,
  url_3gp text default '',
  cover_url text default '',
  downloads bigint default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- If you already created the tracks table earlier, add the district column safely:
alter table public.tracks add column if not exists district text default '';

alter table public.tracks enable row level security;

drop policy if exists "Public read access" on public.tracks;
create policy "Public read access" on public.tracks
  for select using (true);

drop policy if exists "Public download counter update" on public.tracks;
create policy "Public download counter update" on public.tracks
  for update using (true) with check (true);

drop policy if exists "Admin insert only" on public.tracks;
create policy "Admin insert only" on public.tracks
  for insert to authenticated with check (true);

drop policy if exists "Admin delete only" on public.tracks;
create policy "Admin delete only" on public.tracks
  for delete to authenticated using (true);

insert into storage.buckets (id, name, public)
values ('nilesongs-media', 'nilesongs-media', true)
on conflict (id) do nothing;

drop policy if exists "Public read storage" on storage.objects;
create policy "Public read storage" on storage.objects
  for select using (bucket_id = 'nilesongs-media');

drop policy if exists "Admin upload storage" on storage.objects;
create policy "Admin upload storage" on storage.objects
  for insert to authenticated with check (bucket_id = 'nilesongs-media');

drop policy if exists "Admin delete storage" on storage.objects;
create policy "Admin delete storage" on storage.objects
  for delete to authenticated using (bucket_id = 'nilesongs-media');
