import { getSupabaseClient } from '@/lib/supabase';
import type { Subject } from '@/features/tutors/types';

export async function fetchSubjects(): Promise<Subject[]> {
  const { data, error } = await getSupabaseClient()
    .from('subjects')
    .select('id, name, icon, variant, sort_order')
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return (data ?? []).map((s: any) => ({
    id: s.id,
    name: s.name,
    icon: s.icon ?? 'book-outline',
    variant: s.variant ?? 'primary',
    sortOrder: s.sort_order ?? 0,
  }));
}