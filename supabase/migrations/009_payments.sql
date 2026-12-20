create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete restrict,
  provider text not null check (provider in ('paymongo', 'xendit', 'manual')),
  provider_ref text,
  amount_php integer not null check (amount_php >= 0),
  fee_php integer not null default 0 check (fee_php >= 0),
  net_php integer generated always as (amount_php - fee_php) stored,
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'refunded')),
  paid_at timestamptz,
  raw_webhook jsonb,
  created_at timestamptz not null default now(),
  unique (provider, provider_ref),
  check (fee_php <= amount_php)
);

create index if not exists idx_payments_booking_id on public.payments (booking_id);
create index if not exists idx_payments_status on public.payments (status);

alter table public.payments enable row level security;
revoke all on table public.payments from public, anon, authenticated;
grant select, insert on table public.payments to authenticated;

drop policy if exists "payments_participant_select" on public.payments;
create policy "payments_participant_select"
  on public.payments for select to authenticated
  using (
    exists (
      select 1
      from public.bookings
      where bookings.id = payments.booking_id
        and auth.uid() in (bookings.learner_id, bookings.tutor_id)
    )
  );

drop policy if exists "payments_learner_pending_insert" on public.payments;
create policy "payments_learner_pending_insert"
  on public.payments for insert to authenticated
  with check (
    status = 'pending'
    and exists (
      select 1
      from public.bookings
      where bookings.id = payments.booking_id
        and bookings.learner_id = auth.uid()
    )
  );

create table if not exists public.payouts (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid not null references public.profiles(id) on delete restrict,
  amount_php integer not null check (amount_php > 0),
  method text not null check (method in ('gcash', 'maya', 'bank')),
  reference text,
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  period_start date not null,
  period_end date not null,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  check (period_end >= period_start)
);

create index if not exists idx_payouts_tutor_id on public.payouts (tutor_id);

alter table public.payouts enable row level security;
revoke all on table public.payouts from public, anon, authenticated;
grant select on table public.payouts to authenticated;

drop policy if exists "payouts_tutor_select_own" on public.payouts;
create policy "payouts_tutor_select_own"
  on public.payouts for select to authenticated
  using (auth.uid() = tutor_id);