import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radius, spacing } from '@/theme/tokens';

export function TopAppBar({ xp = 320 }: { xp?: number }) {
  return (
    <View style={styles.container}>
      <View style={styles.brand}>
        <Ionicons name="school" size={22} color={colors.primary} />
        <Text style={styles.brandText}>Edify</Text>
      </View>
      <View style={styles.xpBadge}>
        <Ionicons name="flash" size={16} color={colors.primaryDeep} />
        <Text style={styles.xpText}>{xp}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.xl, backgroundColor: colors.white,
    borderBottomWidth: 2, borderBottomColor: colors.borderLighter,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  brandText: { fontFamily: fonts.headingBold, fontSize: 20, color: colors.primary, letterSpacing: -0.5 },
  xpBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: spacing.md, paddingVertical: 4,
    backgroundColor: 'rgba(26, 115, 232, 0.1)', borderRadius: radius.pill,
  },
  xpText: { fontFamily: fonts.headingXBold, fontSize: 14, color: colors.primaryDeep },
});