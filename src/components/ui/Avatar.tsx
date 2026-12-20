import { View, Text, Image, StyleSheet, ImageSourcePropType } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radius } from '@/theme/tokens';

type Props = {
  source?: ImageSourcePropType;
  name?: string;
  size?: number;
  showOnline?: boolean;
  dotColor?: string;
};

export function Avatar({ source, name, size = 64, showOnline, dotColor = colors.success }: Props) {
  const initials = name
    ?.split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <View style={{ width: size, height: size }}>
      <View style={[styles.avatar, { width: size, height: size, borderRadius: radius.lg }]}>
        {source ? (
          <Image source={source} style={styles.image} />
        ) : initials ? (
          <Text style={[styles.initials, { fontSize: size * 0.35 }]}>{initials}</Text>
        ) : (
          <Ionicons name="person" size={size * 0.5} color={colors.textSubtle} />
        )}
      </View>
      {showOnline && <View style={[styles.dot, { backgroundColor: dotColor }]} />}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    backgroundColor: colors.borderLight,
    borderWidth: 2,
    borderColor: colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: { width: '100%', height: '100%' },
  initials: { fontFamily: fonts.headingBold, color: colors.primaryDeep },
  dot: {
    position: 'absolute',
    width: 16, height: 16, borderRadius: 8,
    borderWidth: 2, borderColor: colors.white,
    right: -4, bottom: -4,
  },
});