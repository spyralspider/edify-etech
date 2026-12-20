create or replace function public.get_open_slots(
  p_tutor_id uuid,
  p_from_date date,
  p_to_date date
)
returns table (
  slot_start timestamptz,
  slot_end timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if p_tutor_id is null or p_from_date is null or p_to_date is null then
    raise exception 'Tutor and date range are required';
  end if;
  if p_to_date < p_from_date then
    raise exception 'End date must be on or after start date';
  end if;

  return query
  with calendar_days as (
    select generated_day::date as local_day
    from pg_catalog.generate_series(
      p_from_date::timestamp,
      p_to_date::timestamp,
      interval '1 day'
    ) as day_series(generated_day)
  ), tutor_rules as (
    select
      rules.day_of_week,
      rules.start_time,
      rules.end_time,
      coalesce(nullif(rules.timezone, ''), 'Asia/Manila') as timezone
    from public.availability_rules as rules
    join public.profiles as tutor
      on tutor.id = rules.tutor_id
     and tutor.role = 'tutor'
    where rules.tutor_id = p_tutor_id
      and rules.is_active
  ), candidate_slots as (
    select
      generated_slot as slot_start,
      generated_slot + interval '1 hour' as slot_end
    from calendar_days as days
    join tutor_rules as rules
      on extract(dow from days.local_day)::smallint = rules.day_of_week
    cross join lateral pg_catalog.generate_series(
      (days.local_day + rules.start_time) at time zone rules.timezone,
      ((days.local_day + rules.end_time) at time zone rules.timezone) - interval '1 hour',
      interval '1 hour'
    ) as slot_series(generated_slot)
  )
  select candidates.slot_start, candidates.slot_end
  from candidate_slots as candidates
  where candidates.slot_start > now()
    and not exists (
      select 1
      from public.bookings as existing
      where existing.tutor_id = p_tutor_id
        and existing.status <> 'cancelled'
        and existing.during && pg_catalog.tstzrange(
          candidates.slot_start,
          candidates.slot_end,
          '[)'
        )
    )
  order by candidates.slot_start;
end;
$$;

revoke all on function public.get_open_slots(uuid, date, date) from public, anon;
grant execute on function public.get_open_slots(uuid, date, date) to authenticated;

with selected_tutors as (
  select tutor_profiles.user_id as tutor_id
  from public.tutor_profiles
  join public.profiles
    on profiles.id = tutor_profiles.user_id
   and profiles.role = 'tutor'
  where tutor_profiles.display_name in (
    'Dr. Bruce Banner',
    'Eggsy Unwin',
    'Gwen Stacy'
  )
), schedule as (
  select *
  from (values
    (1::smallint, '18:00'::time, '21:00'::time),
    (3::smallint, '18:00'::time, '21:00'::time),
    (5::smallint, '18:00'::time, '21:00'::time),
    (6::smallint, '09:00'::time, '12:00'::time)
  ) as weekly_schedule(day_of_week, start_time, end_time)
)
insert into public.availability_rules (
  tutor_id,
  day_of_week,
  start_time,
  end_time,
  timezone,
  is_active
)
select
  selected_tutors.tutor_id,
  schedule.day_of_week,
  schedule.start_time,
  schedule.end_time,
  'Asia/Manila',
  true
from selected_tutors
cross join schedule
where not exists (
  select 1
  from public.availability_rules as existing
  where existing.tutor_id = selected_tutors.tutor_id
    and existing.day_of_week = schedule.day_of_week
    and existing.start_time = schedule.start_time
    and existing.end_time = schedule.end_time
);