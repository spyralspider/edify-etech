create table if not exists public.tutor_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  display_name text not null,
  credentials text not null,
  bio text,
  tier text not null check (tier in ('professional','mentor','peer')),
  hourly_rate integer not null check (hourly_rate > 0),
  rating numeric(2,1) not null default 0 check (rating >= 0 and rating <= 5),
  review_count integer not null default 0,
  sessions_completed integer not null default 0,
  is_online boolean not null default true,
  is_verified boolean not null default true,
  avatar_url text,
  professor_ratings text[] not null default array[]::text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tutor_profiles_rating on public.tutor_profiles (rating desc);
create index if not exists idx_tutor_profiles_tier on public.tutor_profiles (tier);

alter table public.tutor_profiles enable row level security;

drop policy if exists "tutor_profiles publicly readable" on public.tutor_profiles;
create policy "tutor_profiles publicly readable"
  on public.tutor_profiles for select using (true);