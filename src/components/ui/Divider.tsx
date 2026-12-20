import { View, Text, StyleSheet } from 'react-native';
import { colors, fonts, spacing } from '@/theme/tokens';

export function Divider({ text }: { text?: string }) {
  if (!text) return <View style={styles.line} />;
  return (
    <View style={styles.row}>
      <View style={styles.line} />
      <Text style={styles.text}>{text}</Text>
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.md },
  line: { flex: 1, height: 2, backgroundColor: colors.borderForm },
  text: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.textSubtle },
});