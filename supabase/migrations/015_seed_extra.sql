insert into public.profiles (id, role, first_name, last_name, gender)
select
  auth_users.id,
  case
    when auth_users.raw_user_meta_data ->> 'role' in ('learner', 'tutor')
      then auth_users.raw_user_meta_data ->> 'role'
    else 'learner'
  end,
  coalesce(auth_users.raw_user_meta_data ->> 'first_name', ''),
  coalesce(auth_users.raw_user_meta_data ->> 'last_name', ''),
  case lower(coalesce(auth_users.raw_user_meta_data ->> 'gender', ''))
    when 'male' then 'male'
    when 'female' then 'female'
    when 'prefer not to say' then 'prefer_not_to_say'
    when 'prefer_not_to_say' then 'prefer_not_to_say'
    else null
  end
from auth.users as auth_users
on conflict (id) do nothing;

with demo_learners (
  id,
  first_name,
  last_name,
  university,
  degree,
  year_level,
  interests
) as (
  values
    (
      '11111111-1111-1111-1111-111111111111'::uuid,
      'Juan',
      'Dela Cruz',
      'University of Santo Tomas',
      'BS Civil Engineering',
      '3rd',
      array['Statics', 'Dynamics']::text[]
    ),
    (
      '22222222-2222-2222-2222-222222222222'::uuid,
      'Maria',
      'Santos',
      'University of the Philippines Diliman',
      'BS Mechanical Engineering',
      '2nd',
      array['Thermodynamics', 'Fluid Mechanics']::text[]
    )
)
update public.profiles as profiles
set first_name = demo_learners.first_name,
    last_name = demo_learners.last_name,
    university = demo_learners.university,
    degree = demo_learners.degree,
    year_level = demo_learners.year_level,
    interests = demo_learners.interests,
    onboarding_complete = true
from demo_learners
join auth.users on auth.users.id = demo_learners.id
where profiles.id = demo_learners.id;

insert into public.profiles (
  id,
  role,
  first_name,
  last_name,
  university,
  degree,
  year_level,
  interests,
  onboarding_complete
)
select
  demo_learners.id,
  'learner',
  demo_learners.first_name,
  demo_learners.last_name,
  demo_learners.university,
  demo_learners.degree,
  demo_learners.year_level,
  demo_learners.interests,
  true
from (
  values
    (
      '11111111-1111-1111-1111-111111111111'::uuid,
      'Juan',
      'Dela Cruz',
      'University of Santo Tomas',
      'BS Civil Engineering',
      '3rd',
      array['Statics', 'Dynamics']::text[]
    ),
    (
      '22222222-2222-2222-2222-222222222222'::uuid,
      'Maria',
      'Santos',
      'University of the Philippines Diliman',
      'BS Mechanical Engineering',
      '2nd',
      array['Thermodynamics', 'Fluid Mechanics']::text[]
    )
) as demo_learners(id, first_name, last_name, university, degree, year_level, interests)
join auth.users on auth.users.id = demo_learners.id
on conflict (id) do nothing;

insert into public.profiles (id, role, first_name, last_name, degree)
select
  tutor_profiles.user_id,
  'tutor',
  split_part(tutor_profiles.display_name, ' ', 1),
  nullif(substr(tutor_profiles.display_name, length(split_part(tutor_profiles.display_name, ' ', 1)) + 2), ''),
  tutor_profiles.credentials
from public.tutor_profiles
join auth.users on auth.users.id = tutor_profiles.user_id
on conflict (id) do nothing;

insert into public.availability_rules (tutor_id, day_of_week, start_time, end_time)
select tutor_profiles.user_id, schedule.day_of_week, schedule.start_time, schedule.end_time
from public.tutor_profiles
join public.profiles on profiles.id = tutor_profiles.user_id and profiles.role = 'tutor'
cross join (
  values
    (1::smallint, '18:00'::time, '21:00'::time),
    (3::smallint, '18:00'::time, '21:00'::time),
    (5::smallint, '18:00'::time, '21:00'::time),
    (6::smallint, '09:00'::time, '12:00'::time)
) as schedule(day_of_week, start_time, end_time)
where not exists (
  select 1
  from public.availability_rules as existing
  where existing.tutor_id = tutor_profiles.user_id
    and existing.day_of_week = schedule.day_of_week
);