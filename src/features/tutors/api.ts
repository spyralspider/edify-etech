import { getSupabaseClient } from '@/lib/supabase';
import type { Tutor, TutorTier } from './types';

const SELECT_TUTOR = `
  id, display_name, credentials, bio, tier, hourly_rate, rating, review_count,
  sessions_completed, is_online, is_verified, avatar_url, professor_ratings,
  tutor_subjects ( subjects ( id, name, icon, variant, sort_order ) )
`;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapTutor(row: any): Tutor {
  const subjects = (row.tutor_subjects ?? [])
    .map((ts: any) => ts.subjects)
    .filter(Boolean)
    .map((s: any) => ({
      id: s.id,
      name: s.name,
      icon: s.icon ?? 'book-outline',
      variant: s.variant ?? 'primary',
      sortOrder: s.sort_order ?? 0,
    }))
    .sort((a: any, b: any) => a.sortOrder - b.sortOrder);

  return {
    id: row.id,
    displayName: row.display_name,
    credentials: row.credentials,
    bio: row.bio ?? undefined,
    tier: row.tier as TutorTier,
    hourlyRate: row.hourly_rate,
    rating: Number(row.rating ?? 0),
    reviewCount: row.review_count ?? 0,
    sessionsCompleted: row.sessions_completed ?? 0,
    isOnline: row.is_online ?? false,
    isVerified: row.is_verified ?? false,
    avatarUrl: row.avatar_url ?? undefined,
    professorRatings: row.professor_ratings ?? [],
    subjects,
  };
}

export async function fetchTutors(): Promise<Tutor[]> {
  const { data, error } = await getSupabaseClient()
    .from('tutor_profiles')
    .select(SELECT_TUTOR)
    .order('rating', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapTutor);
}

export async function fetchTutor(id: string): Promise<Tutor> {
  const { data, error } = await getSupabaseClient()
    .from('tutor_profiles')
    .select(SELECT_TUTOR)
    .eq('id', id)
    .single();
  if (error) throw error;
  return mapTutor(data);
}

export type TutorFilters = {
  query?: string;
  subject?: string;
  tier?: TutorTier;
};

export async function searchTutors(filters: TutorFilters): Promise<Tutor[]> {
  const { data, error } = await getSupabaseClient()
    .from('tutor_profiles')
    .select(SELECT_TUTOR)
    .order('rating', { ascending: false });
  if (error) throw error;

  let tutors = (data ?? []).map(mapTutor);

  if (filters.tier) tutors = tutors.filter((t) => t.tier === filters.tier);
  if (filters.subject) {
    tutors = tutors.filter((t) => t.subjects.some((s) => s.name === filters.subject));
  }
  if (filters.query?.trim()) {
    const q = filters.query.toLowerCase();
    tutors = tutors.filter(
      (t) =>
        t.displayName.toLowerCase().includes(q) ||
        t.credentials.toLowerCase().includes(q) ||
        t.subjects.some((s) => s.name.toLowerCase().includes(q)) ||
        t.professorRatings.some((professor) => professor.toLowerCase().includes(q)),
    );
  }
  return tutors;
}