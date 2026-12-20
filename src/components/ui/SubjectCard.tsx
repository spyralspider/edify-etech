import { Pressable, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { fonts, radius, spacing } from '@/theme/tokens';
import type { Subject } from '@/features/tutors/types';

const VARIANT_MAP = {
  primary: { bg: '#DAE2FF', border: '#356EE7', icon: '#0453CD', text: '#001848' },
  accent:  { bg: '#FFDBCB', border: '#C55500', icon: '#9E4300', text: '#341100' },
  neutral: { bg: '#ECEDF7', border: '#C1C6D6', icon: '#414754', text: '#191C23' },
};

type Props = {
  subject: Subject;
  onPress?: () => void;
};

export function SubjectCard({ subject, onPress }: Props) {
  const v = VARIANT_MAP[subject.variant];
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: v.bg, borderColor: v.border, shadowColor: '#ECEDF7' },
        pressed && { opacity: 0.85 },
      ]}
    >
      <Ionicons name={subject.icon as any} size={20} color={v.icon} />
      <Text style={[styles.label, { color: v.text }]} numberOfLines={1}>
        {subject.name}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 140,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 2,
    gap: spacing.sm,
    marginRight: spacing.md,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  label: {
    fontFamily: fonts.bodySemi,
    fontSize: 14,
  },
});