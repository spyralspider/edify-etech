-- Idempotent seed: clears demo tutors before re-inserting (only affects rows with user_id null)
delete from public.tutor_profiles where user_id is null;

insert into public.tutor_profiles
  (display_name, credentials, tier, hourly_rate, rating, review_count, sessions_completed, is_online, is_verified, professor_ratings)
values
  ('Dr. Bruce Banner',  'PhD in Structural Engineering', 'professional', 850, 4.9, 127, 127, true,  true, array['Dr. Santos','Prof. Reyes']),
  ('Eggsy Unwin',       'MSc Mechanical Design',        'mentor',       550, 4.7,  45,  45, true,  true, array[]::text[]),
  ('Gwen Stacy',        'BS, Chemical Engineering',     'peer',         350, 4.8,  89,  89, true,  true, array[]::text[]),
  ('Dr. Reed Richards', 'PhD in Aerospace Engineering', 'professional', 950, 5.0, 203, 203, true,  true, array['Dr. Cruz','Prof. Villanueva','Dr. Mendoza']),
  ('Peter Parker',      'BS Mechanical Engineering (4th Year)', 'peer', 300, 4.6, 32, 32, true,  true, array[]::text[]),
  ('Tony Stark',        'MS Electrical Engineering',    'mentor',       700, 4.9,  78,  78, false, true, array[]::text[]),
  ('Dr. Jane Foster',   'PhD in Astrophysics',          'professional', 900, 4.8,  91,  91, true,  true, array['Dr. Reyes']),
  ('Shuri Udaku',       'BS Chemical Engineering (3rd Year)', 'peer',   320, 4.9,  54,  54, true,  true, array[]::text[]),
  ('Scott Lang',        'BS Civil Engineering',         'peer',         280, 4.5,  21,  21, false, true, array[]::text[]),
  ('Dr. Stephen Strange','PhD in Mechanical Engineering','professional',1000, 5.0, 156, 156, true,  true, array['Dr. Santos','Dr. Cruz','Prof. Villanueva']),
  ('Hope Van Dyne',     'MSc Materials Engineering',    'mentor',       620, 4.8,  63,  63, true,  true, array[]::text[]),
  ('Michelle Jones',    'BS Civil Engineering (4th Year)', 'peer',      290, 4.7,  41,  41, true,  true, array[]::text[]);

-- Link tutors to subjects
insert into public.tutor_subjects (tutor_id, subject_id)
select tp.id, s.id from public.tutor_profiles tp, public.subjects s
where tp.display_name = 'Dr. Bruce Banner' and s.name in ('Statics','Dynamics');

insert into public.tutor_subjects (tutor_id, subject_id)
select tp.id, s.id from public.tutor_profiles tp, public.subjects s
where tp.display_name = 'Eggsy Unwin' and s.name in ('Thermodynamics','Fluid Mechanics');

insert into public.tutor_subjects (tutor_id, subject_id)
select tp.id, s.id from public.tutor_profiles tp, public.subjects s
where tp.display_name = 'Gwen Stacy' and s.name in ('Chemistry','Physics');

insert into public.tutor_subjects (tutor_id, subject_id)
select tp.id, s.id from public.tutor_profiles tp, public.subjects s
where tp.display_name = 'Dr. Reed Richards' and s.name in ('Dynamics','Fluid Mechanics');

insert into public.tutor_subjects (tutor_id, subject_id)
select tp.id, s.id from public.tutor_profiles tp, public.subjects s
where tp.display_name = 'Peter Parker' and s.name in ('Statics','Dynamics');

insert into public.tutor_subjects (tutor_id, subject_id)
select tp.id, s.id from public.tutor_profiles tp, public.subjects s
where tp.display_name = 'Tony Stark' and s.name in ('Physics','Calculus');

insert into public.tutor_subjects (tutor_id, subject_id)
select tp.id, s.id from public.tutor_profiles tp, public.subjects s
where tp.display_name = 'Dr. Jane Foster' and s.name in ('Physics','Calculus');

insert into public.tutor_subjects (tutor_id, subject_id)
select tp.id, s.id from public.tutor_profiles tp, public.subjects s
where tp.display_name = 'Shuri Udaku' and s.name in ('Chemistry','Physics');

insert into public.tutor_subjects (tutor_id, subject_id)
select tp.id, s.id from public.tutor_profiles tp, public.subjects s
where tp.display_name = 'Scott Lang' and s.name in ('Statics','CAD');

insert into public.tutor_subjects (tutor_id, subject_id)
select tp.id, s.id from public.tutor_profiles tp, public.subjects s
where tp.display_name = 'Dr. Stephen Strange' and s.name in ('Thermodynamics','Fluid Mechanics');

insert into public.tutor_subjects (tutor_id, subject_id)
select tp.id, s.id from public.tutor_profiles tp, public.subjects s
where tp.display_name = 'Hope Van Dyne' and s.name in ('Dynamics','CAD');

insert into public.tutor_subjects (tutor_id, subject_id)
select tp.id, s.id from public.tutor_profiles tp, public.subjects s
where tp.display_name = 'Michelle Jones' and s.name in ('Calculus','Statics');