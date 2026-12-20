import type { Session, User } from '@supabase/supabase-js';
import { getSupabaseClient } from '@/lib/supabase';
import type { CompleteOnboardingInput, Profile, ProfileUpdate, SignUpMeta } from './types';

export async function getSession(): Promise<Session | null> {
  const { data, error } = await getSupabaseClient().auth.getSession();
  if (error) throw error;
  return data.session;
}

export async function signUpWithEmail(email: string, password: string, meta: SignUpMeta) {
  const { data, error } = await getSupabaseClient().auth.signUp({
    email,
    password,
    options: { data: meta },
  });
  if (error) throw error;
  return data;
}

export async function signInWithEmail(email: string, password: string) {
  const { data, error } = await getSupabaseClient().auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOut(): Promise<void> {
  const { error } = await getSupabaseClient().auth.signOut();
  if (error) throw error;
}

export async function fetchMyProfile(): Promise<Profile> {
  const client = getSupabaseClient();
  const { data: userData, error: userError } = await client.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) throw new Error('You must be signed in to load your profile.');

  const { data, error } = await client
    .from('profiles')
    .select('*')
    .eq('id', userData.user.id)
    .single();
  if (error) throw error;
  return data as Profile;
}

export async function updateMyProfile(patch: ProfileUpdate): Promise<Profile> {
  const client = getSupabaseClient();
  const { data: userData, error: userError } = await client.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) throw new Error('You must be signed in to update your profile.');

  const { data, error } = await client
    .from('profiles')
    .update(patch)
    .eq('id', userData.user.id)
    .select('*')
    .single();
  if (error) throw error;
  return data as Profile;
}

export function completeOnboarding(input: CompleteOnboardingInput): Promise<Profile> {
  return updateMyProfile({ ...input, onboarding_complete: true });
}

export async function getCurrentUser(): Promise<User | null> {
  const { data, error } = await getSupabaseClient().auth.getUser();
  if (error) throw error;
  return data.user;
}
