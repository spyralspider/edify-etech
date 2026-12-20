import {
  createContext,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import type { Role } from './store';

export type UserProfile = {
  role: Role;
  onboarding_complete: boolean;
  first_name: string;
  last_name: string;
  university: string | null;
  year_level: string | null;
};

type SessionContextValue = {
  session: Session | null;
  profile: UserProfile | null;
  isLoading: boolean;
  profileError: string | null;
  refreshProfile: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

async function loadProfile(userId: string): Promise<UserProfile | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select('role, onboarding_complete, first_name, last_name, university, year_level')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return data as UserProfile | null;
}

export function SessionProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileResolved, setProfileResolved] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) {
      setSessionLoading(false);
      return;
    }

    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setSessionLoading(false);
    });

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setProfileError(error.message);
      setSession(data.session);
      setSessionLoading(false);
    }).catch((error: unknown) => {
      if (!active) return;
      setProfileError(error instanceof Error ? error.message : 'Unable to restore your session.');
      setSessionLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session) {
      setProfile(null);
      setProfileResolved(true);
      setProfileError(null);
      return;
    }

    let active = true;
    setProfileResolved(false);
    setProfileError(null);
    void loadProfile(session.user.id).then((nextProfile) => {
      if (active) setProfile(nextProfile);
    }).catch((error: unknown) => {
      if (active) setProfileError(error instanceof Error ? error.message : 'Unable to load your profile.');
    }).finally(() => {
      if (active) setProfileResolved(true);
    });

    return () => {
      active = false;
    };
  }, [session?.user.id]);

  const refreshProfile = async () => {
    if (!session) return;
    setProfileResolved(false);
    setProfileError(null);
    try {
      setProfile(await loadProfile(session.user.id));
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : 'Unable to load your profile.');
      throw error;
    } finally {
      setProfileResolved(true);
    }
  };

  return (
    <SessionContext.Provider
      value={{ session, profile, isLoading: sessionLoading || (!!session && !profileResolved), profileError, refreshProfile }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) throw new Error('useSession must be used within SessionProvider.');
  return context;
}