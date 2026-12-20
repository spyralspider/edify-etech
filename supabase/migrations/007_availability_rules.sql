create table if not exists public.availability_rules (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid not null references public.profiles(id) on delete cascade,
  day_of_week smallint not null check (day_of_week between 0 and 6),
  start_time time not null,
  end_time time not null,
  timezone text not null default 'Asia/Manila',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  check (end_time > start_time)
);

create index if not exists idx_availability_rules_tutor_id
  on public.availability_rules (tutor_id);
create index if not exists idx_availability_rules_day_of_week
  on public.availability_rules (day_of_week);

alter table public.availability_rules enable row level security;
revoke all on table public.availability_rules from public, anon, authenticated;
grant select, insert, update, delete on table public.availability_rules to authenticated;

drop policy if exists "availability_rules_authenticated_read" on public.availability_rules;
create policy "availability_rules_authenticated_read"
  on public.availability_rules for select to authenticated
  using (auth.role() = 'authenticated');

drop policy if exists "availability_rules_tutor_manage" on public.availability_rules;
create policy "availability_rules_tutor_manage"
  on public.availability_rules for all to authenticated
  using (auth.uid() = tutor_id)
  with check (auth.uid() = tutor_id);