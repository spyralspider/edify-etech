import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { createClient } from '@supabase/supabase-js';

const localEnv = parseEnv(readFileSync(new URL('../.env', import.meta.url), 'utf8'));
for (const [name, value] of Object.entries(localEnv)) {
  if (!process.env[name]) process.env[name] = value;
}

const supabaseUrl =
  process.env.SUPABASE_URL ||
  process.env.EXPO_PUBLIC_SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const password = process.env.EDIFY_SEED_LEARNER_PASSWORD;

const missingVariables = [
  !supabaseUrl && 'SUPABASE_URL (or an Expo/Next public Supabase URL)',
  !serviceRoleKey && 'SUPABASE_SERVICE_ROLE_KEY',
  !password && 'EDIFY_SEED_LEARNER_PASSWORD',
].filter(Boolean);

if (missingVariables.length > 0) {
  throw new Error(`Missing local seeder variables: ${missingVariables.join(', ')}.`);
}
if (password.length < 12) {
  throw new Error('EDIFY_SEED_LEARNER_PASSWORD must be at least 12 characters.');
}

const parsedUrl = new URL(supabaseUrl);
const isLocal = ['localhost', '127.0.0.1', '::1'].includes(parsedUrl.hostname);
const projectRef = parsedUrl.hostname.endsWith('.supabase.co')
  ? parsedUrl.hostname.slice(0, -'.supabase.co'.length)
  : null;
if (!isLocal && (!projectRef || process.env.EDIFY_SEED_ALLOW_PRODUCTION !== projectRef)) {
  throw new Error(
    'Remote account seeding is blocked. Set EDIFY_SEED_ALLOW_PRODUCTION to the exact Supabase project ref to proceed.',
  );
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const learnerSeeds = [
  {
    email: 'demo.juan@example.test',
    first_name: 'Juan',
    last_name: 'Dela Cruz',
    birthdate: '2004-04-12',
    gender: 'male',
    university: 'University of Santo Tomas',
    degree: 'BS Civil Engineering',
    year_level: '3rd',
    interests: ['Statics', 'Dynamics'],
  },
  {
    email: 'demo.maria@example.test',
    first_name: 'Maria',
    last_name: 'Santos',
    birthdate: '2003-09-26',
    gender: 'female',
    university: 'University of the Philippines Diliman',
    degree: 'BS Mechanical Engineering',
    year_level: '2nd',
    interests: ['Thermodynamics', 'Fluid Mechanics'],
  },
];

const availabilitySchedule = [
  { day_of_week: 1, start_time: '18:00', end_time: '21:00' },
  { day_of_week: 3, start_time: '18:00', end_time: '21:00' },
  { day_of_week: 5, start_time: '18:00', end_time: '21:00' },
  { day_of_week: 6, start_time: '09:00', end_time: '12:00' },
];

const { data: usersData, error: listError } = await supabase.auth.admin.listUsers({
  page: 1,
  perPage: 1000,
});
if (listError) throw listError;
const usersByEmail = new Map(usersData.users.map((user) => [user.email?.toLowerCase(), user]));

async function getOrCreateUser({ email, first_name, last_name, role, gender, display_name }) {
  const normalizedEmail = email.toLowerCase();
  const existingUser = usersByEmail.get(normalizedEmail);
  if (existingUser) return existingUser;

  const { data, error } = await supabase.auth.admin.createUser({
    email: normalizedEmail,
    password,
    email_confirm: true,
    user_metadata: { role, first_name, last_name, gender, display_name },
  });
  if (error) throw error;
  usersByEmail.set(normalizedEmail, data.user);
  return data.user;
}

async function saveProfile(user, profile, role) {
  const { data: existingProfile, error: readError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();
  if (readError) throw readError;
  if (existingProfile && existingProfile.role !== role) {
    throw new Error(
      `Existing profile role mismatch for ${user.email}; refusing to change its role.`,
    );
  }

  const { error } = await supabase.from('profiles').upsert(
    {
      id: user.id,
      role,
      ...profile,
      is_verified_student: false,
      university_email_verified: false,
      onboarding_complete: true,
    },
    { onConflict: 'id' },
  );
  if (error) throw error;
}

for (const learner of learnerSeeds) {
  const user = await getOrCreateUser({ ...learner, role: 'learner' });
  await saveProfile(user, learner, 'learner');
  console.log(`Seeded learner ${learner.email}`);
}

const { data: tutors, error: tutorsError } = await supabase
  .from('tutor_profiles')
  .select('id, display_name, credentials, user_id')
  .order('display_name');
if (tutorsError) throw tutorsError;
if (tutors.length !== 12) {
  throw new Error(`Expected 12 seeded tutor profiles; found ${tutors.length}.`);
}

for (const tutor of tutors) {
  const parts = tutor.display_name.trim().split(/\s+/);
  const firstName = parts[0];
  const lastName = parts.slice(1).join(' ') || firstName;
  const slug = tutor.display_name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.|\.$/g, '');
  const email = `tutor.${slug}@example.test`;
  const user = await getOrCreateUser({
    email,
    first_name: firstName,
    last_name: lastName,
    role: 'tutor',
    gender: 'prefer_not_to_say',
    display_name: tutor.display_name,
  });

  await saveProfile(
    user,
    {
      first_name: firstName,
      last_name: lastName,
      gender: 'prefer_not_to_say',
      degree: tutor.credentials,
      interests: [],
    },
    'tutor',
  );

  if (tutor.user_id && tutor.user_id !== user.id) {
    throw new Error(`Tutor ${tutor.display_name} is already linked to another Auth account.`);
  }
  if (!tutor.user_id) {
    const { error: linkError } = await supabase
      .from('tutor_profiles')
      .update({ user_id: user.id })
      .eq('id', tutor.id);
    if (linkError) throw linkError;
  }

  const { data: existingRules, error: rulesError } = await supabase
    .from('availability_rules')
    .select('day_of_week')
    .eq('tutor_id', user.id);
  if (rulesError) throw rulesError;
  const existingDays = new Set(existingRules.map((rule) => rule.day_of_week));
  const missingRules = availabilitySchedule
    .filter((rule) => !existingDays.has(rule.day_of_week))
    .map((rule) => ({ tutor_id: user.id, ...rule }));

  if (missingRules.length > 0) {
    const { error: availabilityError } = await supabase
      .from('availability_rules')
      .insert(missingRules);
    if (availabilityError) throw availabilityError;
  }

  console.log(`Seeded tutor ${email}`);
}

const { count: profileCount, error: profileCountError } = await supabase
  .from('profiles')
  .select('id', { count: 'exact', head: true });
if (profileCountError) throw profileCountError;
const { count: availabilityCount, error: availabilityCountError } = await supabase
  .from('availability_rules')
  .select('id', { count: 'exact', head: true });
if (availabilityCountError) throw availabilityCountError;

console.log(`Profile rows: ${profileCount}; availability rules: ${availabilityCount}.`);
console.log(
  'Existing Auth account passwords are unchanged; new accounts use EDIFY_SEED_LEARNER_PASSWORD.',
);
