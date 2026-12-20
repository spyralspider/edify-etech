import { useQuery } from '@tanstack/react-query';
import { fetchSubjects } from './api';
import { MOCK_SUBJECTS } from '@/features/tutors/mock';
import { isSupabaseConfigured } from '@/lib/supabase';

export function useSubjects() {
  return useQuery({
    queryKey: ['subjects'],
    queryFn: () => (isSupabaseConfigured ? fetchSubjects() : Promise.resolve(MOCK_SUBJECTS)),
  });
}