import { Text, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { colors, fonts, spacing } from '@/theme/tokens';

export default function TutorComingSoonScreen() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <Text style={styles.title}>Tutor tools are coming soon</Text>
        <Text style={styles.body}>Tutor onboarding is not open yet. Learner registration is available now.</Text>
        <Button label="Back to role selection" variant="outline-dark" onPress={() => router.replace('/role')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  content: { flex: 1, justifyContent: 'center', padding: spacing.xl, gap: spacing.lg },
  title: { fontFamily: fonts.headingBold, fontSize: 24, color: colors.text, textAlign: 'center' },
  body: { fontFamily: fonts.body, fontSize: 15, color: colors.textMuted, textAlign: 'center' },
});