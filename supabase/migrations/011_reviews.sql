create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings(id) on delete cascade,
  learner_id uuid not null references public.profiles(id) on delete cascade,
  tutor_id uuid not null references public.profiles(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  body text check (body is null or char_length(body) <= 2000),
  created_at timestamptz not null default now()
);

create index if not exists idx_reviews_tutor_created_at
  on public.reviews (tutor_id, created_at desc);

alter table public.reviews enable row level security;
revoke all on table public.reviews from public, anon, authenticated;
grant select on table public.reviews to anon, authenticated;
grant insert on table public.reviews to authenticated;

drop policy if exists "reviews_public_select" on public.reviews;
create policy "reviews_public_select"
  on public.reviews for select to anon, authenticated
  using (true);

drop policy if exists "reviews learner insert on completed" on public.reviews;
create policy "reviews learner insert on completed"
  on public.reviews for insert to authenticated
  with check (
    learner_id = auth.uid()
    and exists (
      select 1
      from public.bookings
      where bookings.id = reviews.booking_id
        and bookings.learner_id = auth.uid()
        and bookings.tutor_id = reviews.tutor_id
        and bookings.status = 'completed'
    )
  );