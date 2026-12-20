create table if not exists public.tutor_verifications (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid not null unique references public.profiles(id) on delete cascade,
  id_front_path text not null,
  id_back_path text not null,
  selfie_path text,
  credential_doc_path text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  rejection_reason text,
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.tutor_verifications enable row level security;
revoke all on table public.tutor_verifications from public, anon, authenticated;
grant select, insert, update on table public.tutor_verifications to authenticated;

drop policy if exists "tutor_verifications_select_own" on public.tutor_verifications;
create policy "tutor_verifications_select_own"
  on public.tutor_verifications for select to authenticated
  using (auth.uid() = tutor_id);

drop policy if exists "tutor_verifications_insert_own" on public.tutor_verifications;
create policy "tutor_verifications_insert_own"
  on public.tutor_verifications for insert to authenticated
  with check (auth.uid() = tutor_id);

drop policy if exists "tutor_verifications_admin_update" on public.tutor_verifications;
create policy "tutor_verifications_admin_update"
  on public.tutor_verifications for update to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop trigger if exists trg_touch_updated_at_tutor_verifications on public.tutor_verifications;
create trigger trg_touch_updated_at_tutor_verifications
  before update on public.tutor_verifications
  for each row execute procedure public.touch_updated_at();