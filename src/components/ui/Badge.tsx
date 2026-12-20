import { View, Text, StyleSheet } from 'react-native';
import { fonts, radius } from '@/theme/tokens';
import type { TutorTier } from '@/features/tutors/types';

const TIER_MAP: Record<TutorTier, { bg: string; text: string; label: string }> = {
  professional: { bg: 'rgba(37, 99, 235, 0.10)', text: '#1D4ED8', label: 'Professional' },
  mentor:       { bg: 'rgba(158, 67, 0, 0.10)',  text: '#9E4300', label: 'Senior Mentor' },
  peer:         { bg: 'rgba(22, 163, 74, 0.10)', text: '#15803D', label: 'Student Peer' },
};

export function Badge({ tier }: { tier: TutorTier }) {
  const t = TIER_MAP[tier];
  return (
    <View style={[styles.container, { backgroundColor: t.bg }]}>
      <Text style={[styles.text, { color: t.text }]}>{t.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  text: {
    fontFamily: fonts.bodyXBold,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});