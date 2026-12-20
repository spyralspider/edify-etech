// Role selection — "I'm a Learner" / "I'm a Tutor"
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Logo } from '@/components/ui/Logo';
import { useAuthStore, type Role } from '@/features/auth/store';
import { colors, fonts, spacing } from '@/theme/tokens';

export default function RoleScreen() {
  const router = useRouter();
  const setRole = useAuthStore((s) => s.setRole);

  const choose = (role: Role) => {
    setRole(role);
    router.push(role === 'tutor' ? '/tutor-coming-soon' : '/register/account');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.hero}>
        <Logo size="xl" variant="badge" color={colors.white} />
        <Text style={styles.tagline}>Stop guessing. Start learning.</Text>
      </View>

      <View style={styles.footer}>
        <Button
          label="I'm a Learner"
          size="lg"
          icon="school-outline"
          fullWidth
          onPress={() => choose('learner')}
        />
        <Button
          label="I'm a Tutor"
          variant="outline"
          size="lg"
          icon="person-outline"
          fullWidth
          onPress={() => choose('tutor')}
        />
        <View style={styles.loginRow}>
          <Text style={styles.loginText}>Already have an account? </Text>
          <Pressable onPress={() => router.push('/login')}>
            <Text style={styles.loginLink}>Login</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.onboardingBg },
  hero: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    gap: spacing.xl, paddingHorizontal: spacing.xl,
  },
  tagline: {
    fontFamily: fonts.body, fontSize: 24, lineHeight: 30,
    color: colors.white, textAlign: 'center',
  },
  footer: {
    paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl, gap: spacing.lg,
  },
  loginRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingTop: spacing.md },
  loginText: { fontFamily: fonts.body, fontSize: 16, color: 'rgba(255,255,255,0.7)' },
  loginLink: { fontFamily: fonts.body, fontSize: 16, color: colors.white, textDecorationLine: 'underline' },
});