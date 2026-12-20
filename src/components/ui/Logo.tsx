import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts } from '@/theme/tokens';

type Props = {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'full' | 'badge';
  color?: string;
};

const SIZES = {
  sm: { icon: 24, text: 20, badge: 56 },
  md: { icon: 40, text: 32, badge: 96 },
  lg: { icon: 80, text: 64, badge: 160 },
  xl: { icon: 140, text: 120, badge: 280 },
};

export function Logo({ size = 'md', variant = 'full', color = colors.primary }: Props) {
  const s = SIZES[size];

  if (variant === 'badge') {
    return (
      <View style={[styles.badge, { width: s.badge, height: s.badge, borderRadius: s.badge / 2 }]}>
        <Ionicons name="school" size={s.icon} color={color} />
      </View>
    );
  }

  return (
    <View style={styles.row}>
      <Ionicons name="school" size={s.icon} color={color} />
      <Text style={[styles.text, { fontSize: s.text, color, letterSpacing: -s.text * 0.025 }]}>
        Edify
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  text: { fontFamily: fonts.headingXBold },
});