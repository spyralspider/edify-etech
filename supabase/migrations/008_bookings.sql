create extension if not exists btree_gist;

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  learner_id uuid not null references public.profiles(id) on delete restrict,
  tutor_id uuid not null references public.profiles(id) on delete restrict,
  subject_id uuid references public.subjects(id),
  during tstzrange not null,
  session_type text not null default 'online' check (session_type in ('online', 'in_person')),
  meeting_url text,
  venue text,
  status text not null default 'pending'
    check (status in ('pending', 'awaiting_payment', 'confirmed', 'completed', 'cancelled', 'no_show')),
  price_php integer not null check (price_php >= 0),
  problem_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (learner_id <> tutor_id),
  check (not isempty(during))
);

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'no_overlapping_tutor_bookings'
      and conrelid = 'public.bookings'::regclass
  ) then
    alter table public.bookings
      add constraint no_overlapping_tutor_bookings
      exclude using gist (
        tutor_id with =,
        during with &&
      ) where (status in ('awaiting_payment', 'confirmed', 'completed'));
  end if;
end;
$$;

create index if not exists idx_bookings_learner_id on public.bookings (learner_id);
create index if not exists idx_bookings_tutor_id on public.bookings (tutor_id);
create index if not exists idx_bookings_status on public.bookings (status);
create index if not exists idx_bookings_created_at on public.bookings (created_at desc);

alter table public.bookings enable row level security;
revoke all on table public.bookings from public, anon, authenticated;
grant select, insert, update on table public.bookings to authenticated;

drop policy if exists "bookings_participants_select" on public.bookings;
create policy "bookings_participants_select"
  on public.bookings for select to authenticated
  using (auth.uid() = learner_id or auth.uid() = tutor_id);

drop policy if exists "bookings_learner_insert" on public.bookings;
create policy "bookings_learner_insert"
  on public.bookings for insert to authenticated
  with check (auth.uid() = learner_id);

drop policy if exists "bookings_participants_update" on public.bookings;
create policy "bookings_participants_update"
  on public.bookings for update to authenticated
  using (auth.uid() = learner_id or auth.uid() = tutor_id)
  with check (auth.uid() = learner_id or auth.uid() = tutor_id);

create or replace function public.validate_booking_transition()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  actor uuid := auth.uid();
  actor_role text;
  is_admin boolean := coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
begin
  if row(
    new.id,
    new.learner_id,
    new.tutor_id,
    new.subject_id,
    new.during,
    new.session_type,
    new.price_php,
    new.problem_description
  ) is distinct from row(
    old.id,
    old.learner_id,
    old.tutor_id,
    old.subject_id,
    old.during,
    old.session_type,
    old.price_php,
    old.problem_description
  ) then
    raise exception 'Booking identity, schedule, and price cannot be changed after creation';
  end if;

  if actor = old.learner_id and row(new.meeting_url, new.venue) is distinct from row(old.meeting_url, old.venue) then
    raise exception 'Learners cannot change tutor meeting details';
  end if;

  if new.status is not distinct from old.status then
    return new;
  end if;

  if old.status = 'awaiting_payment' and new.status = 'confirmed' then
    if actor is null or is_admin then
      return new;
    end if;
    raise exception 'Only the payment webhook can confirm a booking';
  end if;

  if actor is null then
    raise exception 'A service transition is not allowed for this booking state';
  end if;

  select profiles.role
    into actor_role
    from public.profiles
    where profiles.id = actor;

  if is_admin then
    return new;
  elsif actor = old.tutor_id then
    if (old.status = 'pending' and new.status in ('awaiting_payment', 'cancelled'))
      or (old.status = 'confirmed' and new.status in ('completed', 'no_show')) then
      return new;
    end if;
  elsif actor = old.learner_id then
    if old.status in ('pending', 'awaiting_payment') and new.status = 'cancelled' then
      return new;
    end if;
  end if;

  raise exception 'Invalid booking status transition for role %', actor_role;
end;
$$;

revoke all on function public.validate_booking_transition() from public, anon, authenticated;
drop trigger if exists trg_validate_booking_transition on public.bookings;
create trigger trg_validate_booking_transition
  before update on public.bookings
  for each row execute procedure public.validate_booking_transition();

drop trigger if exists trg_touch_updated_at_bookings on public.bookings;
create trigger trg_touch_updated_at_bookings
  before update on public.bookings
  for each row execute procedure public.touch_updated_at();

create or replace view public.learner_bookings
with (security_invoker = true)
as
  select * from public.bookings where learner_id = auth.uid();

create or replace view public.tutor_bookings
with (security_invoker = true)
as
  select * from public.bookings where tutor_id = auth.uid();

create or replace view public.tutor_pending_requests
with (security_invoker = true)
as
  select * from public.bookings where tutor_id = auth.uid() and status = 'pending';

grant select on public.learner_bookings, public.tutor_bookings, public.tutor_pending_requests to authenticated;