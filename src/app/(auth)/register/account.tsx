// Registration Step 1 — account credentials and personal details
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

const GENDERS = ['Male', 'Female', 'Prefer not to say'];
const accountSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  firstName: z.string().trim().min(1, 'Enter your first name.'),
  lastName: z.string().trim().min(1, 'Enter your last name.'),
  birthdate: z.string().refine((value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  }, 'Enter a valid date in YYYY-MM-DD format.'),
  gender: z.string().min(1, 'Choose an option.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
  agreed: z.boolean().refine(Boolean, 'You must accept the terms to continue.'),
});

type AccountValues = z.infer<typeof accountSchema>;

export default function AccountScreen() {
  const router = useRouter();
  const role = useAuthStore((state) => state.role) ?? 'learner';
  const draft = useAuthStore((state) => state.draft);
  const updateDraft = useAuthStore((state) => state.updateDraft);
  const {
    control,
    handleSubmit,
    setError,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<AccountValues>({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      email: draft.email,
      firstName: draft.firstName,
      lastName: draft.lastName,
      birthdate: draft.birthdate,
      gender: draft.gender,
      password: '',
      agreed: false,
    },
    mode: 'onChange',
  });
  const gender = watch('gender');
  const agreed = watch('agreed');

  const onSubmit = async ({ email, firstName, lastName, birthdate, gender }: AccountValues) => {
    setError('root', { type: 'server', message: '' });
    updateDraft({ email, firstName, lastName, birthdate, gender });
    try {
      const { data, error } = await getSupabaseClient().auth.signUp({
        email,
        password: watch('password'),
        options: {
          data: { role, first_name: firstName, last_name: lastName, gender },
        },
      });
      if (error) {
        setError('root', { type: 'server', message: error.message });
        return;
      }
      if (!data.user) {
        setError('root', { type: 'server', message: 'Account creation did not return a user. Try again.' });
        return;
      }
      router.push('/register/goals');
    } catch (error) {
      setError('root', {
        type: 'server',
        message: error instanceof Error ? error.message : 'Unable to create your account.',
      });
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <ProgressBar value={33} height={8} />
        <Text style={styles.step}>1 of 3</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Create your account</Text>
        <Text style={styles.subtitle}>Let's get to know you.</Text>

        <Controller
          control={control}
          name="email"
          render={({ field }) => (
            <Input
              label="Email"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              error={errors.email?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="firstName"
          render={({ field }) => (
            <Input label="First name" value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} placeholder="Juan" error={errors.firstName?.message} />
          )}
        />
        <Controller
          control={control}
          name="lastName"
          render={({ field }) => (
            <Input label="Last name" value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} placeholder="Dela Cruz" error={errors.lastName?.message} />
          )}
        />
        <Controller
          control={control}
          name="birthdate"
          render={({ field }) => (
            <Input label="Birthdate" value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} placeholder="YYYY-MM-DD" error={errors.birthdate?.message} />
          )}
        />

        <View>
          <Text style={styles.fieldLabel}>Gender</Text>
          <View style={styles.genderRow}>
            {GENDERS.map((g) => (
              <Pressable
                key={g}
                onPress={() => setValue('gender', g, { shouldValidate: true })}
                style={[styles.pill, gender === g && styles.pillSelected]}
              >
                <Text style={[styles.pillText, gender === g && styles.pillTextSelected]}>{g}</Text>
              </Pressable>
            ))}
          </View>
          {errors.gender?.message ? <Text style={styles.errorText}>{errors.gender.message}</Text> : null}
        </View>

        <Controller
          control={control}
          name="password"
          render={({ field }) => (
            <Input
              label="Password"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              secureTextEntry
              placeholder="Minimum 8 characters"
              autoComplete="new-password"
              error={errors.password?.message}
            />
          )}
        />

        <Pressable style={styles.terms} onPress={() => setValue('agreed', !agreed, { shouldValidate: true })}>
          <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>
            {agreed && <Ionicons name="checkmark" size={14} color={colors.white} />}
          </View>
          <Text style={styles.termsText}>
            I agree to the <Text style={styles.termsLink}>Terms of Service</Text> and{' '}
            <Text style={styles.termsLink}>Privacy Policy</Text>.
          </Text>
        </Pressable>
        {errors.agreed?.message ? <Text style={styles.errorText}>{errors.agreed.message}</Text> : null}
        {errors.root?.message ? <Text style={styles.errorText}>{errors.root.message}</Text> : null}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          label={isSubmitting ? 'Creating account...' : 'Create account & continue'}
          size="lg"
          fullWidth
          disabled={isSubmitting}
          onPress={handleSubmit(onSubmit)}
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
  genderRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  pill: {
    paddingHorizontal: spacing.lg, paddingVertical: spacing.sm + 2,
    borderRadius: 9999, backgroundColor: colors.card,
    borderWidth: 2, borderColor: '#C1C6D6',
  },
  pillSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  pillText: { fontFamily: fonts.body, fontSize: 14, color: colors.text },
  pillTextSelected: { color: colors.white, fontFamily: fonts.bodySemi },
  terms: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  checkbox: {
    width: 20, height: 20, borderRadius: 4,
    borderWidth: 2, borderColor: '#C1C6D6',
    alignItems: 'center', justifyContent: 'center',
  },
  checkboxChecked: { backgroundColor: colors.primary, borderColor: colors.primary },
  termsText: { flex: 1, fontFamily: fonts.body, fontSize: 13, color: colors.textMuted, lineHeight: 18 },
  termsLink: { fontFamily: fonts.bodySemi, color: colors.primary },
  errorText: { fontFamily: fonts.body, fontSize: 12, color: colors.danger },
  footer: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl, paddingTop: spacing.md },
});