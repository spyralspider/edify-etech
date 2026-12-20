create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'learner' check (role in ('learner', 'tutor')),
  first_name text not null default '',
  last_name text not null default '',
  birthdate date,
  gender text check (gender in ('male', 'female', 'prefer_not_to_say')),
  university text,
  degree text,
  year_level text check (year_level in ('1st', '2nd', '3rd', '4th', '5th+')),
  interests text[] not null default array[]::text[],
  avatar_url text,
  is_verified_student boolean not null default false,
  university_email text,
  university_email_verified boolean not null default false,
  onboarding_complete boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles (role);

alter table public.profiles enable row level security;
revoke all on table public.profiles from public, anon, authenticated;
grant select, insert on table public.profiles to authenticated;
grant update (
  first_name,
  last_name,
  birthdate,
  gender,
  university,
  degree,
  year_level,
  interests,
  avatar_url,
  university_email,
  onboarding_complete
) on table public.profiles to authenticated;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select to authenticated
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert to authenticated
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text;
  requested_gender text;
begin
  requested_role := case
    when new.raw_user_meta_data ->> 'role' in ('learner', 'tutor')
      then new.raw_user_meta_data ->> 'role'
    else 'learner'
  end;

  requested_gender := case lower(coalesce(new.raw_user_meta_data ->> 'gender', ''))
    when 'male' then 'male'
    when 'female' then 'female'
    when 'prefer not to say' then 'prefer_not_to_say'
    when 'prefer_not_to_say' then 'prefer_not_to_say'
    else null
  end;

  insert into public.profiles (id, role, first_name, last_name, gender)
  values (
    new.id,
    requested_role,
    coalesce(new.raw_user_meta_data ->> 'first_name', ''),
    coalesce(new.raw_user_meta_data ->> 'last_name', ''),
    requested_gender
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.prevent_role_change()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    raise exception 'Profile role cannot be changed after signup';
  end if;
  return new;
end;
$$;

revoke all on function public.prevent_role_change() from public, anon, authenticated;
drop trigger if exists trg_prevent_role_change on public.profiles;
create trigger trg_prevent_role_change
  before update of role on public.profiles
  for each row execute procedure public.prevent_role_change();

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function public.touch_updated_at() from public, anon, authenticated;
drop trigger if exists trg_touch_updated_at_profiles on public.profiles;
create trigger trg_touch_updated_at_profiles
  before update on public.profiles
  for each row execute procedure public.touch_updated_at();