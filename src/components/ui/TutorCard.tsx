import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radius, spacing } from '@/theme/tokens';
import { Avatar } from './Avatar';
import { Badge } from './Badge';
import { Button } from './Button';
import type { Tutor } from '@/features/tutors/types';

type Props = {
  tutor: Tutor;
  variant?: 'compact' | 'detailed';
  onPress?: () => void;
  onBook?: () => void;
};

export function TutorCard({ tutor, variant = 'compact', onPress, onBook }: Props) {
  if (variant === 'compact') return <CompactTutorCard tutor={tutor} onPress={onPress} onBook={onBook} />;
  return <DetailedTutorCard tutor={tutor} onPress={onPress} onBook={onBook} />;
}

/* ────────────────────────────────────────────────────────────── */
function CompactTutorCard({ tutor, onPress, onBook }: { tutor: Tutor; onPress?: () => void; onBook?: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [compact.card, pressed && { opacity: 0.9 }]}>
      <View style={compact.avatarBox}>
        <Avatar name={tutor.displayName} size={80} showOnline={tutor.isOnline} />
      </View>
      <View style={compact.info}>
        <Text style={compact.name} numberOfLines={1}>{tutor.displayName}</Text>
        <Text style={compact.credentials} numberOfLines={1}>{tutor.credentials}</Text>
        <View style={compact.ratingRow}>
          <Ionicons name="star" size={12} color={colors.accent} />
          <Text style={compact.rating}>{tutor.rating.toFixed(1)}</Text>
          <Text style={compact.reviews}>· {tutor.sessionsCompleted} sessions</Text>
        </View>
        <Button label="Book" size="sm" fullWidth onPress={onBook ?? onPress} />
      </View>
    </Pressable>
  );
}

/* ────────────────────────────────────────────────────────────── */
function DetailedTutorCard({ tutor, onPress, onBook }: { tutor: Tutor; onPress?: () => void; onBook?: () => void }) {
  const courseNames = tutor.subjects.map((s) => s.name).join(', ');
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [detailed.card, pressed && { opacity: 0.9 }]}>
      {/* Header */}
      <View style={detailed.header}>
        <View style={detailed.headerLeft}>
          <Avatar name={tutor.displayName} size={56} showOnline={tutor.isOnline} />
          <View style={detailed.info}>
            <Badge tier={tutor.tier} />
            <Text style={detailed.name} numberOfLines={1}>{tutor.displayName}</Text>
            <Text style={detailed.credentials} numberOfLines={2}>{tutor.credentials}</Text>
          </View>
        </View>
        <View style={detailed.rateBox}>
          <View style={detailed.ratingBox}>
            <Text style={detailed.ratingLabel}>RATING</Text>
            <Text style={detailed.ratingValue}>{tutor.rating.toFixed(1)}</Text>
          </View>
          <Text style={detailed.rate}>
            ₱<Text style={detailed.rateValue}>{tutor.hourlyRate}</Text>/hr
          </Text>
        </View>
      </View>

      {/* Courses & professor ratings */}
      <View style={detailed.coursesBlock}>
        <Text style={detailed.coursesLabel}>ACED COURSES & INSTRUCTOR RATINGS</Text>
        <View style={detailed.pillsRow}>
          {courseNames ? (
            <View style={detailed.coursePill}>
              <Text style={detailed.coursePillText} numberOfLines={1}>{courseNames}</Text>
            </View>
          ) : null}
          {tutor.professorRatings.length > 0 ? (
            <View style={detailed.profPill}>
              <Text style={detailed.profPillLabel}>INSTRUCTORS</Text>
              <View style={detailed.profDivider} />
              <Text style={detailed.profPillText} numberOfLines={1}>
                {tutor.professorRatings.slice(0, 2).join(', ')}
                {tutor.professorRatings.length > 2 ? ` +${tutor.professorRatings.length - 2}` : ''}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* Footer */}
      <View style={detailed.footer}>
        <View style={detailed.locationRow}>
          <Ionicons name="location-outline" size={14} color={colors.textMuted} />
          <Text style={detailed.locationText}>Online</Text>
        </View>
        <Button label="Book" size="sm" onPress={onBook ?? onPress} style={{ minWidth: 140 }} />
      </View>
    </Pressable>
  );
}

/* ────────────────────────────────────────────────────────────── */
const compact = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: spacing.lg,
    padding: spacing.lg,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.borderLight,
    shadowColor: colors.borderLight,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
    marginBottom: spacing.lg,
  },
  avatarBox: { width: 80, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, gap: 4 },
  name: { fontFamily: fonts.headingBold, fontSize: 20, color: colors.text },
  credentials: { fontFamily: fonts.body, fontSize: 12, color: colors.primaryDeep },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  rating: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.text },
  reviews: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted },
});

const detailed = StyleSheet.create({
  card: {
    padding: spacing.lg,
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    borderWidth: 2,
    borderColor: colors.borderLighter,
    shadowColor: colors.borderLight,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
    gap: spacing.lg,
    marginBottom: spacing.lg,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  headerLeft: { flexDirection: 'row', gap: spacing.md, flex: 1 },
  info: { flex: 1, gap: 4 },
  name: { fontFamily: fonts.headingBold, fontSize: 16, color: colors.text, marginTop: 2 },
  credentials: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted },
  rateBox: { alignItems: 'flex-end', gap: 4 },
  ratingBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#DBEAFE',
    borderRadius: radius.sm, paddingHorizontal: 8, paddingVertical: 4, gap: 4,
  },
  ratingLabel: { fontFamily: fonts.headingRegular, fontSize: 10, color: colors.primary },
  ratingValue: { fontFamily: fonts.bodyBlack, fontSize: 14, color: colors.primary },
  rate: { fontFamily: fonts.headingRegular, fontSize: 16, color: colors.accent },
  rateValue: { fontFamily: fonts.headingRegular, fontSize: 16 },
  coursesBlock: { gap: spacing.xs },
  coursesLabel: {
    fontFamily: fonts.headingRegular, fontSize: 10,
    color: colors.textSubtle, letterSpacing: 0.5, textTransform: 'uppercase',
  },
  pillsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  coursePill: {
    backgroundColor: colors.tint, borderRadius: radius.pill,
    paddingHorizontal: spacing.md, paddingVertical: 4,
  },
  coursePillText: { fontFamily: fonts.body, fontSize: 12, color: '#0040A2' },
  profPill: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.tint, borderRadius: radius.pill,
    paddingHorizontal: spacing.md, paddingVertical: 4, gap: spacing.sm,
  },
  profPillLabel: { fontFamily: fonts.body, fontSize: 10, color: '#0040A2', opacity: 0.7 },
  profDivider: { width: 1, height: 12, backgroundColor: 'rgba(0, 64, 162, 0.2)' },
  profPillText: { fontFamily: fonts.body, fontSize: 11, color: '#0040A2', maxWidth: 120 },
  footer: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderTopWidth: 1, borderTopColor: colors.borderLighter, paddingTop: spacing.lg,
  },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  locationText: { fontFamily: fonts.body, fontSize: 14, color: colors.textMuted },
});