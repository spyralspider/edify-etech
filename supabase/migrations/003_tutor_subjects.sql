create table if not exists public.tutor_subjects (
  tutor_id uuid not null references public.tutor_profiles(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  primary key (tutor_id, subject_id)
);

alter table public.tutor_subjects enable row level security;

drop policy if exists "tutor_subjects publicly readable" on public.tutor_subjects;
create policy "tutor_subjects publicly readable"
  on public.tutor_subjects for select using (true);