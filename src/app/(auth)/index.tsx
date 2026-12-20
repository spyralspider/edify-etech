// Welcome screen — the first thing users see at route "/"
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Logo } from '@/components/ui/Logo';
import { colors, fonts, spacing } from '@/theme/tokens';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.hero}>
        <Logo size="xl" variant="badge" color={colors.white} />
        <Text style={styles.tagline}>Stop guessing.{'\n'}Start learning.</Text>
      </View>

      <View style={styles.footer}>
        <Button
          label="Register"
          variant="outline"
          size="lg"
          fullWidth
          onPress={() => router.push('/role')}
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
  loginRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  loginText: { fontFamily: fonts.body, fontSize: 16, color: 'rgba(255,255,255,0.7)' },
  loginLink: { fontFamily: fonts.body, fontSize: 16, color: colors.white, textDecorationLine: 'underline' },
});