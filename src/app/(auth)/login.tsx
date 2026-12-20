// Login screen — email + password, then social providers (placeholders)
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Logo } from '@/components/ui/Logo';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Divider } from '@/components/ui/Divider';
import { SocialButton } from '@/components/ui/SocialButton';
import { colors, fonts, spacing } from '@/theme/tokens';
import { getSupabaseClient } from '@/lib/supabase';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
    mode: 'onChange',
  });

  const handleLogin = async ({ email, password }: LoginValues) => {
    setSubmitError(null);
    try {
      const { error } = await getSupabaseClient().auth.signInWithPassword({ email, password });
      if (error) setSubmitError(error.message);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Unable to sign in. Try again.');
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.logoWrap}>
          <Logo size="md" />
        </View>

        <Card style={styles.formCard}>
          <Text style={styles.title}>Welcome back</Text>

          <Controller
            control={control}
            name="email"
            render={({ field }) => (
              <Input
                label="Email"
                placeholder="you@example.com"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                error={errors.email?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="password"
            render={({ field }) => (
              <Input
                label="Password"
                placeholder="Your password"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                secureTextEntry
                autoComplete="password"
                error={errors.password?.message}
              />
            )}
          />

          <Pressable style={styles.forgotWrap}>
            <Text style={styles.linkText}>Forgot password?</Text>
          </Pressable>

          {submitError ? <Text style={styles.errorText}>{submitError}</Text> : null}
          <Button
            label={isSubmitting ? 'Signing in...' : 'Login'}
            size="md"
            fullWidth
            disabled={isSubmitting}
            onPress={handleSubmit(handleLogin)}
          />
        </Card>

        <View style={styles.divider}>
          <Divider text="Or continue with" />
        </View>

        <View style={styles.social}>
          <SocialButton provider="google"    onPress={() => Alert.alert('Coming soon')} />
          <SocialButton provider="apple"     onPress={() => Alert.alert('Coming soon')} />
          <SocialButton provider="microsoft" onPress={() => Alert.alert('Coming soon')} />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>New user? </Text>
          <Pressable onPress={() => router.push('/role')}>
            <Text style={styles.linkText}>Create an Account</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  scroll: { padding: spacing.xl, gap: spacing.lg },
  logoWrap: { alignItems: 'center', paddingTop: spacing.xl, paddingBottom: spacing.lg },
  formCard: { gap: spacing.md },
  title: { fontFamily: fonts.headingBold, fontSize: 20, color: colors.text, textAlign: 'center', marginBottom: spacing.sm },
  forgotWrap: { alignItems: 'flex-end', paddingBottom: spacing.sm },
  linkText: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.primary },
  errorText: { fontFamily: fonts.body, fontSize: 13, color: colors.danger },
  divider: { paddingVertical: spacing.sm },
  social: { gap: spacing.md },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingTop: spacing.lg },
  footerText: { fontFamily: fonts.body, fontSize: 16, color: colors.textMuted },
});