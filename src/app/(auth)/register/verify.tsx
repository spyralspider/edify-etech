// Registration Step 3 — university email verification
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { colors, fonts, spacing } from '@/theme/tokens';
import { getSupabaseClient } from '@/lib/supabase';
import { useAuthStore } from '@/features/auth/store';
import { useSession } from '@/features/auth/session';

const verifySchema = z.object({
  email: z.string().trim().email('Enter a valid university email address.'),
});

type VerifyValues = z.infer<typeof verifySchema>;

export default function VerifyScreen() {
  const router = useRouter();
  const { session, refreshProfile } = useSession();
  const draft = useAuthStore((state) => state.draft);
  const updateDraft = useAuthStore((state) => state.updateDraft);
  const resetDraft = useAuthStore((state) => state.reset);
  const [isSkipping, setIsSkipping] = useState(false);
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<VerifyValues>({
    resolver: zodResolver(verifySchema),
    defaultValues: { email: draft.universityEmail },
    mode: 'onChange',
  });

  const finishProfile = async (universityEmail: string | null) => {
    setError('root', { type: 'server', message: '' });
    if (!session) {
      setError('root', {
        type: 'server',
        message: 'Confirm your sign-in email, then log in to save your profile. Your registration draft is preserved.',
      });
      return;
    }

    setIsSkipping(universityEmail === null);
    updateDraft({ universityEmail: universityEmail ?? '' });
    try {
      const currentDraft = useAuthStore.getState().draft;
      const { error } = await getSupabaseClient()
        .from('profiles')
        .update({
          first_name: currentDraft.firstName,
          last_name: currentDraft.lastName,
          birthdate: currentDraft.birthdate || null,
          gender: currentDraft.gender || null,
          university: currentDraft.university || null,
          degree: currentDraft.degree || null,
          year_level: currentDraft.yearLevel || null,
          interests: currentDraft.interests,
          university_email: universityEmail,
          university_email_verified: false,
          onboarding_complete: true,
        })
        .eq('id', session.user.id)
        .select('id')
        .single();
      if (error) {
        setError('root', { type: 'server', message: error.message });
        return;
      }
      await refreshProfile();
      resetDraft();
    } catch (error) {
      setError('root', {
        type: 'server',
        message: error instanceof Error ? error.message : 'Unable to save your profile.',
      });
    } finally {
      setIsSkipping(false);
    }
  };

  const onSubmit = async ({ email }: VerifyValues) => finishProfile(email);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <ProgressBar value={100} height={8} />
        <Text style={styles.step}>3 of 3</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.iconWrap}>
          <Ionicons name="school" size={64} color={colors.primary} />
        </View>

        <Text style={styles.title}>Verify your school</Text>
        <Text style={styles.subtitle}>
          Use your university email to get the verified badge. Student peers need this to tutor.
        </Text>

        <Controller
          control={control}
          name="email"
          render={({ field }) => (
            <Input
              label="University email"
              value={field.value}
              onChangeText={(email) => {
                field.onChange(email);
                updateDraft({ universityEmail: email });
              }}
              onBlur={field.onBlur}
              placeholder="you@university.edu"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              error={errors.email?.message}
            />
          )}
        />

        <View style={styles.tip}>
          <Ionicons name="information-circle-outline" size={18} color={colors.primary} />
          <Text style={styles.tipText}>
            Your address will be saved, but school-email verification is not connected yet. It will not be marked verified.
          </Text>
        </View>
        {!session ? (
          <Text style={styles.tipText}>Confirm the sign-in email used on the previous step, then log in to finish onboarding.</Text>
        ) : null}
        {errors.root?.message ? <Text style={styles.errorText}>{errors.root.message}</Text> : null}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          label={isSubmitting ? 'Saving profile...' : 'Save profile & finish'}
          size="lg"
          fullWidth
          disabled={isSubmitting || isSkipping}
          onPress={handleSubmit(onSubmit)}
        />
        <Pressable disabled={isSubmitting || isSkipping} onPress={() => void finishProfile(null)} style={styles.skipWrap}>
          <Text style={styles.skipText}>{isSkipping ? 'Saving...' : 'Skip university email'}</Text>
        </Pressable>
        {!session ? (
          <Pressable onPress={() => router.replace('/login')} style={styles.skipWrap}>
            <Text style={styles.skipText}>Go to login</Text>
          </Pressable>
        ) : null}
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
  iconWrap: {
    alignItems: 'center', paddingVertical: spacing.xl,
    backgroundColor: colors.surface, borderRadius: 16,
  },
  title: { fontFamily: fonts.headingBold, fontSize: 24, color: colors.text, textAlign: 'center' },
  subtitle: { fontFamily: fonts.body, fontSize: 14, color: colors.textMuted, textAlign: 'center', marginBottom: spacing.sm },
  tip: {
    flexDirection: 'row', gap: spacing.sm,
    padding: spacing.md, backgroundColor: colors.tint, borderRadius: 12,
    alignItems: 'flex-start',
  },
  tipText: { flex: 1, fontFamily: fonts.body, fontSize: 13, color: colors.primaryDeep, lineHeight: 18 },
  footer: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl, paddingTop: spacing.md, gap: spacing.md },
  skipWrap: { alignItems: 'center', paddingVertical: spacing.sm },
  skipText: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.textSubtle },
  errorText: { fontFamily: fonts.body, fontSize: 13, color: colors.danger, lineHeight: 18 },
});