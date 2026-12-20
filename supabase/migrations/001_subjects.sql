create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  icon text default 'book-outline',
  variant text not null default 'primary' check (variant in ('primary','accent','neutral')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.subjects enable row level security;

drop policy if exists "subjects publicly readable" on public.subjects;
create policy "subjects publicly readable"
  on public.subjects for select using (true);

insert into public.subjects (name, icon, variant, sort_order) values
  ('Calculus',        'calculator-outline', 'primary', 1),
  ('Physics',         'planet-outline',     'primary', 2),
  ('Statics',         'cube-outline',       'primary', 3),
  ('Dynamics',        'rocket-outline',     'accent',  4),
  ('Thermodynamics',  'flame-outline',      'accent',  5),
  ('CAD',             'construct-outline',  'neutral', 6),
  ('Fluid Mechanics', 'water-outline',      'accent',  7),
  ('Chemistry',       'flask-outline',      'primary', 8)
on conflict (name) do nothing;