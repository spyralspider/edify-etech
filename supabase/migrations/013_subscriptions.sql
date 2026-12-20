create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan text not null check (plan in ('premium_monthly', 'premium_annual')),
  status text not null check (status in ('active', 'cancelled', 'past_due', 'expired')),
  price_php integer not null check (price_php >= 0),
  billing_period_start timestamptz not null,
  billing_period_end timestamptz not null,
  provider_ref text,
  created_at timestamptz not null default now(),
  cancelled_at timestamptz,
  check (billing_period_end > billing_period_start)
);

create index if not exists idx_subscriptions_user_id on public.subscriptions (user_id);

alter table public.subscriptions enable row level security;
revoke all on table public.subscriptions from public, anon, authenticated;
grant select on table public.subscriptions to authenticated;

drop policy if exists "subscriptions_select_own" on public.subscriptions;
create policy "subscriptions_select_own"
  on public.subscriptions for select to authenticated
  using (auth.uid() = user_id);