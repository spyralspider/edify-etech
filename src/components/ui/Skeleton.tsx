import { View, StyleSheet, Animated, Easing } from 'react-native';
import { useEffect, useRef } from 'react';
import { colors, radius, spacing } from '@/theme/tokens';

type Props = {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: any;
};

export function Skeleton({ width = '100%', height = 16, borderRadius = 8, style }: Props) {
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        { width: width as any, height, borderRadius, backgroundColor: colors.borderLight, opacity },
        style,
      ]}
    />
  );
}

export function TutorCardSkeleton() {
  return (
    <View style={styles.card}>
      <Skeleton width={64} height={64} borderRadius={16} />
      <View style={styles.info}>
        <Skeleton width="60%" height={20} />
        <Skeleton width="80%" height={14} style={{ marginTop: spacing.sm }} />
        <Skeleton width="40%" height={14} style={{ marginTop: spacing.sm }} />
        <Skeleton width="100%" height={40} style={{ marginTop: spacing.md }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.borderLight,
    marginBottom: spacing.lg,
  },
  info: { flex: 1 },
});