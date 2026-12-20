import { View, Text, ScrollView, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';

import { useTutor } from '@/features/tutors/hooks';
import { colors, fonts, radius, spacing } from '@/theme/tokens';

export default function TutorProfileScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useTutor(id);

  if (q.isLoading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <BackBar onBack={() => router.back()} />
        <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>
      </SafeAreaView>
    );
  }

  if (q.isError) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <BackBar onBack={() => router.back()} />
        <EmptyState icon="alert-circle-outline" title="Couldn't load tutor" subtitle="Check your connection and try again." />
      </SafeAreaView>
    );
  }

  if (!q.data) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <BackBar onBack={() => router.back()} />
        <EmptyState icon="person-remove-outline" title="Tutor not found" subtitle="This profile may have been removed." />
      </SafeAreaView>
    );
  }

  const tutor = q.data;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <BackBar onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header card */}
        <Card style={styles.headerCard}>
          <View style={styles.avatarRow}>
            <Avatar name={tutor.displayName} size={96} showOnline={tutor.isOnline} />
            <View style={styles.headerInfo}>
              <Badge tier={tutor.tier} />
              <Text style={styles.name}>{tutor.displayName}</Text>
              <Text style={styles.credentials}>{tutor.credentials}</Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <Stat label="Rating" value={`${tutor.rating.toFixed(1)}★`} />
            <Stat label="Sessions" value={String(tutor.sessionsCompleted)} />
            <Stat label="Rate" value={`₱${tutor.hourlyRate}/hr`} />
          </View>
        </Card>

        {/* Bio */}
        <Section title="About">
          <Text style={styles.bio}>
            {tutor.bio ??
              `${tutor.displayName} is a verified ${tierLabel(tutor.tier)} specializing in ${tutor.subjects
                .map((s) => s.name)
                .join(', ') || 'engineering subjects'}.`}
          </Text>
        </Section>

        {/* Subjects */}
        {tutor.subjects.length > 0 && (
          <Section title="Subjects taught">
            <View style={styles.pillsRow}>
              {tutor.subjects.map((s) => (
                <View key={s.id} style={styles.subjectPill}>
                  <Ionicons name={s.icon as any} size={14} color={colors.primaryDeep} />
                  <Text style={styles.subjectPillText}>{s.name}</Text>
                </View>
              ))}
            </View>
          </Section>
        )}

        {/* Professor ratings */}
        {tutor.professorRatings.length > 0 && (
          <Section title="Knows these professors">
            <View style={styles.pillsRow}>
              {tutor.professorRatings.map((p) => (
                <View key={p} style={styles.profPill}>
                  <Text style={styles.profPillText}>{p}</Text>
                </View>
              ))}
            </View>
          </Section>
        )}

        {/* Reviews placeholder */}
        <Section title="Reviews">
          <Text style={styles.placeholder}>Reviews will appear here after completed sessions.</Text>
        </Section>
      </ScrollView>

      {/* Sticky footer */}
      <View style={styles.footer}>
        <Button
          label="Booking coming soon"
          size="lg"
          fullWidth
          disabled
        />
      </View>
    </SafeAreaView>
  );
}

function BackBar({ onBack }: { onBack: () => void }) {
  return (
    <View style={styles.backBar}>
      <Pressable onPress={onBack} hitSlop={12}>
        <Ionicons name="arrow-back" size={24} color={colors.text} />
      </Pressable>
      <Text style={styles.backTitle}>Tutor Profile</Text>
      <View style={{ width: 24 }} />
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function tierLabel(tier: string) {
  return tier === 'professional' ? 'Professional Professor' : tier === 'mentor' ? 'Senior Mentor' : 'Student Peer';
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  backBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.xl, paddingVertical: spacing.lg,
    borderBottomWidth: 2, borderBottomColor: colors.borderLighter,
  },
  backTitle: { fontFamily: fonts.headingBold, fontSize: 16, color: colors.text },
  scroll: { paddingHorizontal: spacing.xl, paddingBottom: 120, gap: spacing.xl },

  headerCard: { gap: spacing.lg },
  avatarRow: { flexDirection: 'row', gap: spacing.lg, alignItems: 'center' },
  headerInfo: { flex: 1, gap: 4 },
  name: { fontFamily: fonts.headingBold, fontSize: 22, color: colors.text },
  credentials: { fontFamily: fonts.body, fontSize: 13, color: colors.textMuted },

  statsRow: {
    flexDirection: 'row', justifyContent: 'space-around',
    borderTopWidth: 1, borderTopColor: colors.borderLighter, paddingTop: spacing.lg,
  },
  stat: { alignItems: 'center', gap: 2 },
  statValue: { fontFamily: fonts.headingBold, fontSize: 18, color: colors.text },
  statLabel: { fontFamily: fonts.body, fontSize: 11, color: colors.textSubtle, textTransform: 'uppercase', letterSpacing: 0.5 },

  section: { gap: spacing.md },
  sectionTitle: { fontFamily: fonts.headingBold, fontSize: 18, color: colors.text },
  bio: { fontFamily: fonts.body, fontSize: 14, color: colors.textMuted, lineHeight: 22 },
  placeholder: { fontFamily: fonts.body, fontSize: 13, color: colors.textSubtle, fontStyle: 'italic' },

  pillsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  subjectPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: colors.tint, borderRadius: radius.pill,
    paddingHorizontal: spacing.md, paddingVertical: 6,
  },
  subjectPillText: { fontFamily: fonts.bodySemi, fontSize: 13, color: colors.primaryDeep },
  profPill: {
    backgroundColor: '#FEF3C7', borderRadius: radius.pill,
    paddingHorizontal: spacing.md, paddingVertical: 6,
  },
  profPillText: { fontFamily: fonts.bodySemi, fontSize: 13, color: colors.accent },

  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: spacing.xl, paddingBottom: spacing.xl, paddingTop: spacing.lg,
    backgroundColor: colors.white, borderTopWidth: 2, borderTopColor: colors.borderLighter,
  },
});