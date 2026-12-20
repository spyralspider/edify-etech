// Registration Step 2 — university, degree, year level, interests
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Chip } from '@/components/ui/Chip';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { colors, fonts, spacing } from '@/theme/tokens';
import { useAuthStore } from '@/features/auth/store';

const INTERESTS = ['Calculus', 'Physics', 'Statics', 'Dynamics', 'Thermodynamics', 'CAD', 'Fluid Mechanics', 'Chemistry'];
const YEARS = ['1st', '2nd', '3rd', '4th', '5th+'];

export default function GoalsScreen() {
  const router = useRouter();
  const draft = useAuthStore((state) => state.draft);
  const updateDraft = useAuthStore((state) => state.updateDraft);

  const toggle = (interest: string) => {
    const interests = draft.interests.includes(interest)
      ? draft.interests.filter((item) => item !== interest)
      : [...draft.interests, interest];
    updateDraft({ interests });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <ProgressBar value={66} height={8} />
        <Text style={styles.step}>2 of 3</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Your studies</Text>
        <Text style={styles.subtitle}>Help us match you with the right tutors.</Text>

        <Input
          label="University"
          value={draft.university}
          onChangeText={(university) => updateDraft({ university })}
          placeholder="e.g. UST, UP Diliman, DLSU"
        />
        <Input
          label="Degree program"
          value={draft.degree}
          onChangeText={(degree) => updateDraft({ degree })}
          placeholder="e.g. BS Civil Engineering"
        />

        <View>
          <Text style={styles.fieldLabel}>Year level</Text>
          <View style={styles.yearRow}>
            {YEARS.map((y) => (
              <Pressable
                key={y}
                onPress={() => updateDraft({ yearLevel: y })}
                style={[styles.pill, draft.yearLevel === y && styles.pillSelected]}
              >
                <Text style={[styles.pillText, draft.yearLevel === y && styles.pillTextSelected]}>{y}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View>
          <Text style={styles.fieldLabel}>Subjects you need help with</Text>
          <View style={styles.interestsWrap}>
            {INTERESTS.map((interest) => (
              <Chip
                key={interest}
                label={interest}
                selected={draft.interests.includes(interest)}
                onPress={() => toggle(interest)}
              />
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          label="Continue"
          size="lg"
          fullWidth
          onPress={() => router.push('/register/verify')}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.xl, paddingVertical: spacing.lg, gap: spacing.md,
  },
  step: { fontFamily: fonts.bodySemi, fontSize: 12, color: colors.textSubtle },
  scroll: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl, gap: spacing.lg },
  title: { fontFamily: fonts.headingBold, fontSize: 24, color: colors.text },
  subtitle: { fontFamily: fonts.body, fontSize: 14, color: colors.textMuted, marginBottom: spacing.sm },
  fieldLabel: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.textMuted, marginBottom: spacing.sm },
  yearRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  pill: {
    paddingHorizontal: spacing.lg, paddingVertical: spacing.sm + 2,
    borderRadius: 9999, backgroundColor: colors.card,
    borderWidth: 2, borderColor: '#C1C6D6',
  },
  pillSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  pillText: { fontFamily: fonts.body, fontSize: 14, color: colors.text },
  pillTextSelected: { color: colors.white, fontFamily: fonts.bodySemi },
  interestsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  footer: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl, paddingTop: spacing.md },
});