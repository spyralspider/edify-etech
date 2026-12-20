import { useQuery } from '@tanstack/react-query';
import { fetchTutors, fetchTutor, searchTutors, type TutorFilters } from './api';
import { MOCK_TUTORS } from './mock';
import { isSupabaseConfigured } from '@/lib/supabase';

/** All tutors — falls back to mock if Supabase isn't seeded yet. */
export function useTutors() {
  return useQuery({
    queryKey: ['tutors'],
    queryFn: () => (isSupabaseConfigured ? fetchTutors() : Promise.resolve(MOCK_TUTORS)),
  });
}

/** Single tutor by ID. */
export function useTutor(id: string | undefined) {
  return useQuery({
    queryKey: ['tutor', id],
    queryFn: async () => {
      if (!id) throw new Error('Missing tutor id');
      if (!isSupabaseConfigured) {
        const mock = MOCK_TUTORS.find((t) => t.id === id);
        if (mock) return mock;
        throw new Error('Tutor not found');
      }
      return fetchTutor(id);
    },
    enabled: !!id,
  });
}

/** Search with filters, paginated client-side. */
export function useTutorSearch(filters: TutorFilters) {
  return useQuery({
    queryKey: ['tutors', 'search', filters],
    queryFn: () => (isSupabaseConfigured ? searchTutors(filters) : Promise.resolve(filterMock(filters))),
  });
}

function filterMock(filters: TutorFilters) {
  let list = [...MOCK_TUTORS];
  if (filters.tier) list = list.filter((t) => t.tier === filters.tier);
  if (filters.subject) list = list.filter((t) => t.subjects.some((s) => s.name === filters.subject));
  if (filters.query?.trim()) {
    const q = filters.query.toLowerCase();
    list = list.filter(
      (t) =>
        t.displayName.toLowerCase().includes(q) ||
        t.credentials.toLowerCase().includes(q) ||
        t.subjects.some((s) => s.name.toLowerCase().includes(q)) ||
        t.professorRatings.some((professor) => professor.toLowerCase().includes(q)),
    );
  }
  return list;
}