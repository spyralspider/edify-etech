import { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { TopAppBar } from '@/components/ui/TopAppBar';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { colors, fonts, spacing } from '@/theme/tokens';
import { getSupabaseClient } from '@/lib/supabase';
import { useAuthStore } from '@/features/auth/store';
import { useSession } from '@/features/auth/session';

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, profileError, refreshProfile } = useSession();
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const displayName = [profile?.first_name, profile?.last_name].filter(Boolean).join(' ') || 'Learner';

  const handleLogout = async () => {
    setLogoutError(null);
    setIsSigningOut(true);
    try {
      const { error } = await getSupabaseClient().auth.signOut();
      if (error) {
        setLogoutError(error.message);
        return;
      }
      useAuthStore.getState().reset();
      router.replace('/');
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : 'Unable to sign out. Try again.');
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }} edges={['top']}>
      <TopAppBar />
      <ScrollView contentContainerStyle={{ padding: spacing.xl, gap: spacing.lg }}>
        <Card style={{ alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xxl }}>
          <Avatar name={displayName} size={80} />
          <Text style={{ fontFamily: fonts.headingBold, fontSize: 20, color: colors.text }}>{displayName}</Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 14, color: colors.textMuted }}>
            {profile?.role === 'tutor' ? 'Tutor' : 'Learner'} · {profile?.university || 'University not set'} · {profile?.year_level || 'Year not set'}
          </Text>
        </Card>
        {profileError ? (
          <View style={{ alignItems: 'center', gap: spacing.sm }}>
            <Text style={{ color: colors.danger, textAlign: 'center' }}>{profileError}</Text>
            <Button label="Retry profile load" variant="ghost" onPress={() => void refreshProfile().catch(() => undefined)} />
          </View>
        ) : null}
        {logoutError ? <Text style={{ color: colors.danger, textAlign: 'center' }}>{logoutError}</Text> : null}
        <Button
          label={isSigningOut ? 'Signing out...' : 'Logout'}
          variant="outline-dark"
          icon="log-out-outline"
          fullWidth
          disabled={isSigningOut}
          onPress={handleLogout}
        />
      </ScrollView>
    </SafeAreaView>
  );
}