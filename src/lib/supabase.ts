import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

declare global {
  // eslint-disable-next-line no-var
  var __edifySupabase: SupabaseClient | undefined;
}

function getClient(): SupabaseClient | null {
  if ((Platform.OS === 'web' && typeof window === 'undefined') || !isSupabaseConfigured) {
    return null;
  }
  if (globalThis.__edifySupabase) return globalThis.__edifySupabase;

  globalThis.__edifySupabase = createClient(supabaseUrl!, supabaseAnonKey!, {
    auth: {
      storage: Platform.OS === 'web' ? undefined : AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: Platform.OS === 'web',
      flowType: 'pkce',
    },
  });
  return globalThis.__edifySupabase;
}

export const supabase: SupabaseClient | null = getClient();

export function getSupabaseClient(): SupabaseClient {
  if (!supabase) {
    throw new Error('Supabase is unavailable in this runtime or is not configured.');
  }
  return supabase;
}