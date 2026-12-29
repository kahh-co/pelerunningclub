-- ============================================================================
-- Pelerun Club — setup Supabase
-- Jalankan seluruh isi file ini di Supabase Dashboard > SQL Editor > New query.
-- Aman dijalankan ulang (idempotent untuk tabel, bucket, dan seed jadwal).
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- Tabel
-- ----------------------------------------------------------------------------

create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('image', 'video')),
  storage_path text not null unique,
  mime_type text not null,
  size_bytes bigint not null default 0 check (size_bytes >= 0),
  width integer check (width is null or width > 0),
  height integer check (height is null or height > 0),
  created_at timestamptz not null default now()
);

create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  media_id uuid not null references public.media(id) on delete cascade,
  alt text not null,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.documentation (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  type text not null check (type in ('video', 'album', 'event')),
  title text not null,
  date date not null,
  summary text not null,
  cover_media_id uuid references public.media(id) on delete set null,
  video_media_id uuid references public.media(id) on delete set null,
  video_url text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.documentation_photos (
  id uuid primary key default gen_random_uuid(),
  documentation_id uuid not null references public.documentation(id) on delete cascade,
  media_id uuid not null references public.media(id) on delete cascade,
  alt text not null,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.run_sessions (
  id uuid primary key default gen_random_uuid(),
  day text not null,
  title text not null,
  time text not null check (time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  distance text not null,
  meeting_point text not null,
  maps_url text,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists gallery_items_sort_idx
  on public.gallery_items (is_published, sort_order, created_at);
create index if not exists documentation_date_idx
  on public.documentation (is_published, date desc);
create index if not exists documentation_photos_doc_idx
  on public.documentation_photos (documentation_id, position);
create index if not exists run_sessions_sort_idx
  on public.run_sessions (is_published, sort_order, created_at);

-- Hanya server (service role) yang membaca/menulis tabel-tabel ini.
-- RLS aktif tanpa policy = anon key tidak bisa mengakses data langsung.
alter table public.media enable row level security;
alter table public.gallery_items enable row level security;
alter table public.documentation enable row level security;
alter table public.documentation_photos enable row level security;
alter table public.run_sessions enable row level security;

-- Supabase project baru tidak selalu memberi hak akses tabel baru ke
-- service_role secara otomatis. Aplikasi hanya mengakses tabel lewat server
-- memakai service role key; anon/authenticated sengaja tidak diberi akses.
grant usage on schema public to service_role;
grant select, insert, update, delete, references, trigger, truncate on
  public.media,
  public.gallery_items,
  public.documentation,
  public.documentation_photos,
  public.run_sessions
  to service_role;
grant all privileges on all sequences in schema public to service_role;

-- ----------------------------------------------------------------------------
-- Storage: bucket publik `media` (foto WebP + video MP4/WebM)
-- Upload dilakukan lewat signed upload URL dari server, dibatasi di aplikasi:
-- gambar maks. 15 MB (setelah konversi biasanya < 2 MB), video maks. 100 MB.
-- ----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  104857600,
  array['image/webp', 'video/mp4', 'video/webm']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- ----------------------------------------------------------------------------
-- Seed jadwal awal (hanya jika tabel run_sessions masih kosong).
-- Silakan ubah/hapus lewat Panel Moderator setelah setup.
-- ----------------------------------------------------------------------------

insert into public.run_sessions (day, title, time, distance, meeting_point, sort_order)
select seed.day, seed.title, seed.time, seed.distance, seed.meeting_point, seed.sort_order
from (
  values
    ('Selasa', 'Selasa Santuy', '06:00', '4–5 KM', 'Danau Sunter', 0),
    ('Kamis', 'Ngebut tipis2', '06:00', '5–6 KM', 'Velodrome Jakarta Timur', 1),
    ('Minggu', 'Long Run + Ngopi', '05:30', '8–10 KM', 'Rumah Labib -> CFD Sudirman', 2)
) as seed(day, title, time, distance, meeting_point, sort_order)
where not exists (select 1 from public.run_sessions);
