import { Text, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts, spacing } from '@/theme/tokens';

export default function TutorToolsComingSoonScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <Text style={styles.title}>Tutor tools are coming soon</Text>
        <Text style={styles.body}>Your tutor workspace is not available in this build yet.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  content: { flex: 1, justifyContent: 'center', padding: spacing.xl, gap: spacing.md },
  title: { fontFamily: fonts.headingBold, fontSize: 24, color: colors.text, textAlign: 'center' },
  body: { fontFamily: fonts.body, fontSize: 15, color: colors.textMuted, textAlign: 'center' },
});