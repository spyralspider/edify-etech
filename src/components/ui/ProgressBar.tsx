import { View, StyleSheet } from 'react-native';
import { colors, radius } from '@/theme/tokens';

type Props = { value: number; height?: number };

export function ProgressBar({ value, height = 12 }: Props) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <View style={[styles.track, { height }]}>
      <View style={[styles.fill, { width: `${clamped}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    backgroundColor: colors.borderLight,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: '#D8D9E3',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: colors.xp,
    borderRadius: radius.pill,
  },
});