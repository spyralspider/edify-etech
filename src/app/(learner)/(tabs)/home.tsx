import { View, Text, ScrollView, FlatList, Pressable, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { TopAppBar } from '@/components/ui/TopAppBar';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { SubjectCard } from '@/components/ui/SubjectCard';
import { TutorCard } from '@/components/ui/TutorCard';
import { Button } from '@/components/ui/Button';
import { Skeleton, TutorCardSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';

import { useSubjects } from '@/features/subjects/hooks';
import { useTutors } from '@/features/tutors/hooks';
import { colors, fonts, spacing } from '@/theme/tokens';

export default function HomeScreen() {
  const router = useRouter();
  const subjectsQ = useSubjects();
  const tutorsQ = useTutors();

  const topTutors = (tutorsQ.data ?? []).slice(0, 3);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <TopAppBar xp={320} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Greeting */}
        <View style={styles.header}>
          <Text style={styles.greeting}>Hey Juan! 👋</Text>
          <Text style={styles.subtitle}>Ready for your next breakthrough?</Text>
        </View>

        {/* Post a problem CTA (rework) */}
        <Pressable
          onPress={() => Alert.alert('Coming soon', 'Post a problem will be available in the next sprint.')}
          style={({ pressed }) => [styles.postCard, pressed && { opacity: 0.9 }]}
        >
          <View style={styles.postIconWrap}>
            <Ionicons name="help-buoy-outline" size={24} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.postTitle}>Stuck on something?</Text>
            <Text style={styles.postSubtitle}>Post your problem and get matched with a tutor</Text>
          </View>
          <Ionicons name="arrow-forward" size={20} color={colors.primary} />
        </Pressable>

        {/* XP / Progress card */}
        <Card style={styles.xpCard}>
          <View style={styles.xpRow}>
            <Text style={styles.xpLabel}>Level 3</Text>
            <Text style={styles.xpValue}>680 / 1000 XP</Text>
          </View>
          <ProgressBar value={68} />
        </Card>

        {/* Subjects horizontal scroller */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Subjects</Text>
          {subjectsQ.isLoading ? (
            <View style={styles.subjectsRow}>
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} width={140} height={96} borderRadius={12} style={{ marginRight: spacing.md }} />
              ))}
            </View>
          ) : subjectsQ.isError ? (
            <EmptyState
              icon="alert-circle-outline"
              title="Couldn't load subjects"
              subtitle="Check your connection and try again."
            />
          ) : subjectsQ.data && subjectsQ.data.length > 0 ? (
            <FlatList
              data={subjectsQ.data}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(s) => s.id}
              renderItem={({ item }) => (
                <SubjectCard
                  subject={item}
                  onPress={() => router.push({ pathname: '/search', params: { subject: item.name } })}
                />
              )}
              contentContainerStyle={{ paddingRight: spacing.md }}
            />
          ) : (
            <EmptyState icon="book-outline" title="No subjects available" subtitle="Check back soon." />
          )}
        </View>

        {/* Top tutors */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Top Tutors</Text>
            <Pressable onPress={() => router.push('/search')}>
              <Text style={styles.seeAll}>See all</Text>
            </Pressable>
          </View>

          {tutorsQ.isLoading ? (
            <>
              <TutorCardSkeleton />
              <TutorCardSkeleton />
            </>
          ) : tutorsQ.isError ? (
            <EmptyState
              icon="alert-circle-outline"
              title="Couldn't load tutors"
              subtitle="Pull down to refresh or try again later."
            />
          ) : topTutors.length === 0 ? (
            <EmptyState
              icon="people-outline"
              title="No tutors yet"
              subtitle="Check back soon — new tutors are joining every week."
            />
          ) : (
            topTutors.map((tutor) => (
              <TutorCard
                key={tutor.id}
                tutor={tutor}
                variant="compact"
                onPress={() => router.push(`/tutor/${tutor.id}`)}
                onBook={() => router.push(`/tutor/${tutor.id}`)}
              />
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  scroll: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.xl },
  header: { gap: 4 },
  greeting: { fontFamily: fonts.headingXBold, fontSize: 32, color: colors.text, letterSpacing: -0.64 },
  subtitle: { fontFamily: fonts.body, fontSize: 16, color: colors.textMuted },

  postCard: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    padding: spacing.lg, backgroundColor: colors.tint,
    borderRadius: 12, borderWidth: 2, borderColor: '#356EE7',
  },
  postIconWrap: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center',
  },
  postTitle: { fontFamily: fonts.headingBold, fontSize: 16, color: colors.primaryDeep },
  postSubtitle: { fontFamily: fonts.body, fontSize: 12, color: '#0040A2' },

  xpCard: { gap: spacing.md },
  xpRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  xpLabel: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.text },
  xpValue: { fontFamily: fonts.headingXBold, fontSize: 14, color: colors.accent },

  section: { gap: spacing.md },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontFamily: fonts.headingBold, fontSize: 24, color: colors.text, letterSpacing: -0.24 },
  seeAll: { fontFamily: fonts.body, fontSize: 14, color: colors.primaryDeep },
  subjectsRow: { flexDirection: 'row' },
});