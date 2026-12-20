create table if not exists public.xp_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  event_type text not null check (event_type in (
    'session_completed',
    'practice_completed',
    'goal_achieved',
    'review_submitted',
    'signup_bonus',
    'streak_bonus'
  )),
  xp_delta integer not null,
  ref_id uuid,
  ref_type text,
  created_at timestamptz not null default now(),
  unique (user_id, event_type, ref_id)
);

create index if not exists idx_xp_events_user_created_at
  on public.xp_events (user_id, created_at desc);

alter table public.xp_events enable row level security;
revoke all on table public.xp_events from public, anon, authenticated;
grant select on table public.xp_events to authenticated;

drop policy if exists "xp_events_select_own" on public.xp_events;
create policy "xp_events_select_own"
  on public.xp_events for select to authenticated
  using (auth.uid() = user_id);

create or replace view public.user_xp_totals
with (security_invoker = true)
as
  select user_id, coalesce(sum(xp_delta), 0)::bigint as total_xp
  from public.xp_events
  group by user_id;

create or replace view public.user_active_days
with (security_invoker = true)
as
  select distinct
    user_id,
    (created_at at time zone 'Asia/Manila')::date as active_date
  from public.xp_events;

grant select on public.user_xp_totals, public.user_active_days to authenticated;

create or replace function public.award_booking_completion_xp()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.status = 'confirmed' and new.status = 'completed' then
    insert into public.xp_events (user_id, event_type, xp_delta, ref_id, ref_type)
    values
      (new.learner_id, 'session_completed', 100, new.id, 'booking'),
      (new.tutor_id, 'session_completed', 50, new.id, 'booking')
    on conflict (user_id, event_type, ref_id) do nothing;
  end if;
  return new;
end;
$$;

revoke all on function public.award_booking_completion_xp() from public, anon, authenticated;
drop trigger if exists trg_award_booking_completion_xp on public.bookings;
create trigger trg_award_booking_completion_xp
  after update of status on public.bookings
  for each row execute procedure public.award_booking_completion_xp();