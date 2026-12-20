import { Pressable, Text, StyleSheet } from 'react-native';
import { colors, fonts, radius, spacing } from '@/theme/tokens';

type Props = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
};

export function Chip({ label, selected, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.chipSelected,
        pressed && { opacity: 0.85 },
      ]}
    >
      <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 2,
    borderColor: '#C1C6D6',
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    borderBottomWidth: 4,
    borderBottomColor: '#1E40AF',
  },
  label: { fontFamily: fonts.body, fontSize: 14, color: colors.text },
  labelSelected: { color: colors.white, fontFamily: fonts.bodySemi },
});