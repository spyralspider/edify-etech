import { useEffect } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useRouter, useSegments, type Href } from 'expo-router';
import { useSession } from './session';
import { colors, fonts, spacing } from '@/theme/tokens';

export function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const segments = useSegments() as string[];
  const { session, profile, isLoading, profileError, refreshProfile } = useSession();
  const firstSegment = segments[0];
  const secondSegment = segments[1];
  const role = profile?.role ?? (session?.user.user_metadata?.role === 'tutor' ? 'tutor' : 'learner');

  let redirectTo: Href | null = null;
  if (!isLoading && !session && (firstSegment === '(learner)' || firstSegment === '(tutor)')) {
    redirectTo = '/';
  } else if (!isLoading && session && firstSegment === '(learner)' && role === 'tutor') {
    redirectTo = profile?.onboarding_complete ? '/tutor/coming-soon' : '/register/goals';
  } else if (!isLoading && session && firstSegment === '(tutor)') {
    if (role !== 'tutor') redirectTo = '/home';
    else if (!profile?.onboarding_complete) redirectTo = '/register/goals';
    else if (segments[1] !== 'tutor' || segments[2] !== 'coming-soon') redirectTo = '/tutor/coming-soon';
  } else if (!isLoading && session && firstSegment === '(auth)' && secondSegment !== 'tutor-coming-soon') {
    const isRegistration = secondSegment === 'register';
    if (isRegistration && !profile?.onboarding_complete) {
      redirectTo = null;
    } else if (!profileError) {
      redirectTo = profile?.onboarding_complete
        ? role === 'tutor' ? '/tutor/coming-soon' : '/home'
        : '/register/goals';
    }
  }

  useEffect(() => {
    if (redirectTo) router.replace(redirectTo);
  }, [redirectTo, router]);

  if (isLoading || redirectTo) return null;
  if (session && profileError) {
    return (
      <SafeAreaView style={styles.errorScreen}>
        <View style={styles.errorContent}>
          <Text style={styles.errorTitle}>We couldn't load your profile</Text>
          <Text style={styles.errorMessage}>{profileError}</Text>
          <Pressable onPress={() => void refreshProfile().catch(() => undefined)} style={styles.retry}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }
  return children;
}

const styles = StyleSheet.create({
  errorScreen: { flex: 1, backgroundColor: colors.white, justifyContent: 'center', padding: spacing.xl },
  errorContent: { gap: spacing.md, alignItems: 'center' },
  errorTitle: { fontFamily: fonts.headingBold, color: colors.text, fontSize: 20, textAlign: 'center' },
  errorMessage: { fontFamily: fonts.body, color: colors.textMuted, fontSize: 14, textAlign: 'center' },
  retry: { padding: spacing.md },
  retryText: { fontFamily: fonts.bodySemi, color: colors.primary, fontSize: 15 },
});