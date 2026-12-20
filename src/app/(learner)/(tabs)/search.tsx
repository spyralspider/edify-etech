import { useState, useMemo } from 'react';
import { View, Text, FlatList, TextInput, Pressable, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { TopAppBar } from '@/components/ui/TopAppBar';
import { Chip } from '@/components/ui/Chip';
import { TutorCard } from '@/components/ui/TutorCard';
import { TutorCardSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';

import { useTutorSearch } from '@/features/tutors/hooks';
import { useSubjects } from '@/features/subjects/hooks';
import { colors, fonts, radius, spacing } from '@/theme/tokens';

const PAGE_SIZE = 5;

export default function SearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ subject?: string }>();
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState<string | undefined>(params.subject);
  const [page, setPage] = useState(1);

  const subjectsQ = useSubjects();
  const tutorsQ = useTutorSearch({ query, subject });

  const tutors = tutorsQ.data ?? [];
  const totalPages = Math.max(1, Math.ceil(tutors.length / PAGE_SIZE));
  const paginated = useMemo(
    () => tutors.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [tutors, page],
  );

  const resetAnd = (fn: () => void) => { fn(); setPage(1); };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <TopAppBar />

      <FlatList
        data={paginated}
        keyExtractor={(t) => t.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.header}>
            {/* Search input */}
            <View style={styles.searchWrap}>
              <Ionicons name="search" size={18} color={colors.textSubtle} style={styles.searchIcon} />
              <TextInput
                value={query}
                onChangeText={(t) => resetAnd(() => setQuery(t))}
                placeholder="Search tutor, subject, or professor..."
                placeholderTextColor={colors.textPlaceholder}
                style={styles.searchInput}
                autoCapitalize="none"
              />
            </View>

            {/* Filter chips */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
              <View style={{ marginRight: spacing.sm }}>
                <Chip label="All" selected={!subject} onPress={() => resetAnd(() => setSubject(undefined))} />
              </View>
              {(subjectsQ.data ?? []).map((s) => (
                <View key={s.id} style={{ marginRight: spacing.sm }}>
                  <Chip label={s.name} selected={subject === s.name} onPress={() => resetAnd(() => setSubject(s.name))} />
                </View>
              ))}
            </ScrollView>

            {/* Result count */}
            {!tutorsQ.isLoading && !tutorsQ.isError && (
              <Text style={styles.countText}>
                {tutors.length} {tutors.length === 1 ? 'tutor' : 'tutors'} found
              </Text>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <TutorCard
            tutor={item}
            variant="detailed"
            onPress={() => router.push(`/tutor/${item.id}`)}
            onBook={() => router.push(`/tutor/${item.id}`)}
          />
        )}
        ListEmptyComponent={
          tutorsQ.isLoading ? (
            <View>
              <TutorCardSkeleton />
              <TutorCardSkeleton />
              <TutorCardSkeleton />
            </View>
          ) : tutorsQ.isError ? (
            <EmptyState
              icon="alert-circle-outline"
              title="Couldn't load tutors"
              subtitle="Check your connection and try again."
            />
          ) : (
            <EmptyState
              icon="search-outline"
              title="No tutors match your search"
              subtitle="Try a different subject or clear the filters."
            />
          )
        }
        ListFooterComponent={
          tutors.length > 0 ? <Pagination current={page} total={totalPages} onChange={setPage} /> : undefined
        }
      />
    </SafeAreaView>
  );
}

function Pagination({ current, total, onChange }: { current: number; total: number; onChange: (n: number) => void }) {
  if (total <= 1) return null;
  const pages: (number | '...')[] = [];
  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || (i >= current - 1 && i <= current + 1)) pages.push(i);
    else if (pages[pages.length - 1] !== '...') pages.push('...');
  }
  return (
    <View style={styles.pagination}>
      <Pressable disabled={current === 1} onPress={() => onChange(current - 1)} style={[styles.pageBtn, current === 1 && { opacity: 0.4 }]}>
        <Ionicons name="chevron-back" size={18} color={colors.primary} />
      </Pressable>
      {pages.map((p, idx) =>
        p === '...' ? (
          <Text key={`dots-${idx}`} style={styles.pageDots}>…</Text>
        ) : (
          <Pressable
            key={p}
            onPress={() => onChange(p)}
            style={[styles.pageBtn, p === current && styles.pageBtnActive]}
          >
            <Text style={[styles.pageText, p === current && styles.pageTextActive]}>{p}</Text>
          </Pressable>
        ),
      )}
      <Pressable disabled={current === total} onPress={() => onChange(current + 1)} style={[styles.pageBtn, current === total && { opacity: 0.4 }]}>
        <Ionicons name="chevron-forward" size={18} color={colors.primary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  listContent: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl },
  header: { gap: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.md },

  searchWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderTopWidth: 1, borderLeftWidth: 1, borderRightWidth: 1, borderBottomWidth: 4,
    borderColor: colors.primary,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    height: 56,
  },
  searchIcon: { marginRight: spacing.md },
  searchInput: {
    flex: 1, fontFamily: fonts.body, fontSize: 16, color: colors.text, paddingVertical: 0,
  },

  chipsRow: { paddingVertical: 4 },

  countText: { fontFamily: fonts.body, fontSize: 12, color: colors.textSubtle },

  pagination: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing.sm, paddingVertical: spacing.xl,
  },
  pageBtn: {
    minWidth: 40, height: 40, paddingHorizontal: spacing.sm,
    alignItems: 'center', justifyContent: 'center',
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.white,
  },
  pageBtnActive: { backgroundColor: '#EFF6FF', borderColor: '#DBEAFE' },
  pageText: { fontFamily: fonts.body, fontSize: 14, color: colors.textMuted },
  pageTextActive: { fontFamily: fonts.bodyBold, color: colors.primary },
  pageDots: { fontFamily: fonts.body, color: colors.textSubtle, paddingHorizontal: 4 },
});