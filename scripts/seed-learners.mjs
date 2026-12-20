import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL ?? process.env.EXPO_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const password = process.env.EDIFY_SEED_LEARNER_PASSWORD;

if (!supabaseUrl || !serviceRoleKey || !password) {
  throw new Error(
    'Set SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and EDIFY_SEED_LEARNER_PASSWORD in the local .env file.',
  );
}

if (password.length < 12) {
  throw new Error('EDIFY_SEED_LEARNER_PASSWORD must be at least 12 characters.');
}

const parsedUrl = new URL(supabaseUrl);
if (!['localhost', '127.0.0.1', '::1'].includes(parsedUrl.hostname)) {
  throw new Error('Learner account seeding is restricted to a local Supabase URL.');
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const learnerSeeds = [
  {
    email: 'learner.ana@example.test',
    first_name: 'Ana',
    last_name: 'Santos',
    birthdate: '2004-04-12',
    gender: 'Female',
    university: 'University of Santo Tomas',
    degree: 'BS Civil Engineering',
    year_level: '3rd',
    interests: ['Calculus', 'Statics', 'Fluid Mechanics'],
  },
  {
    email: 'learner.miguel@example.test',
    first_name: 'Miguel',
    last_name: 'Reyes',
    birthdate: '2003-09-26',
    gender: 'Male',
    university: 'University of the Philippines Diliman',
    degree: 'BS Mechanical Engineering',
    year_level: '4th',
    interests: ['Dynamics', 'Thermodynamics', 'CAD'],
  },
  {
    email: 'learner.jamie@example.test',
    first_name: 'Jamie',
    last_name: 'Cruz',
    birthdate: '2005-01-08',
    gender: 'Prefer not to say',
    university: 'De La Salle University',
    degree: 'BS Chemical Engineering',
    year_level: '2nd',
    interests: ['Chemistry', 'Physics', 'Calculus'],
  },
];

const { data: usersData, error: listError } = await supabase.auth.admin.listUsers({
  page: 1,
  perPage: 1000,
});
if (listError) throw listError;

for (const learner of learnerSeeds) {
  let user = usersData.users.find((candidate) => candidate.email === learner.email);

  if (!user) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: learner.email,
      password,
      email_confirm: true,
      user_metadata: {
        role: 'learner',
        first_name: learner.first_name,
        last_name: learner.last_name,
        gender: learner.gender,
      },
    });
    if (error) throw error;
    user = data.user;
  }

  const { email, ...profile } = learner;
  const { error: profileError } = await supabase.from('profiles').upsert(
    {
      id: user.id,
      ...profile,
      role: 'learner',
      onboarding_complete: true,
    },
    { onConflict: 'id' },
  );
  if (profileError) throw profileError;

  console.log(`Seeded learner ${email}`);
}

const tutor = {
  email: 'tutor.demo@example.test',
  first_name: 'Taylor',
  last_name: 'Morgan',
  birthdate: '1998-06-15',
  gender: 'Prefer not to say',
  university: 'University of Santo Tomas',
  degree: 'BS Mechanical Engineering',
  year_level: null,
  interests: ['Statics', 'Dynamics', 'Calculus'],
};

let tutorUser = usersData.users.find((candidate) => candidate.email === tutor.email);
if (!tutorUser) {
  const { data, error } = await supabase.auth.admin.createUser({
    email: tutor.email,
    password,
    email_confirm: true,
    user_metadata: {
      role: 'tutor',
      first_name: tutor.first_name,
      last_name: tutor.last_name,
      gender: tutor.gender,
    },
  });
  if (error) throw error;
  tutorUser = data.user;
}

const { email: tutorEmail, ...tutorProfile } = tutor;
const { error: tutorAccountProfileError } = await supabase.from('profiles').upsert(
  {
    id: tutorUser.id,
    ...tutorProfile,
    role: 'tutor',
    onboarding_complete: true,
  },
  { onConflict: 'id' },
);
if (tutorAccountProfileError) throw tutorAccountProfileError;

const tutorDirectoryProfile = {
  user_id: tutorUser.id,
  display_name: `${tutor.first_name} ${tutor.last_name}`,
  credentials: tutor.degree,
  bio: 'Demo tutor account for local testing.',
  tier: 'mentor',
  hourly_rate: 450,
  rating: 0,
  review_count: 0,
  sessions_completed: 0,
  is_online: true,
  is_verified: false,
  professor_ratings: [],
};
const { data: existingTutorProfile, error: findTutorProfileError } = await supabase
  .from('tutor_profiles')
  .select('id')
  .eq('user_id', tutorUser.id)
  .maybeSingle();
if (findTutorProfileError) throw findTutorProfileError;

const tutorProfileResult = existingTutorProfile
  ? await supabase
      .from('tutor_profiles')
      .update(tutorDirectoryProfile)
      .eq('id', existingTutorProfile.id)
  : await supabase.from('tutor_profiles').insert(tutorDirectoryProfile);
if (tutorProfileResult.error) throw tutorProfileResult.error;

console.log(`Seeded tutor ${tutorEmail}`);
console.log(
  'New accounts use EDIFY_SEED_LEARNER_PASSWORD; existing account passwords are unchanged.',
);
