import { Pressable, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radius } from '@/theme/tokens';

type Variant = 'primary' | 'secondary' | 'outline' | 'outline-dark' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  icon?: keyof typeof Ionicons.glyphMap;
  iconPosition?: 'left' | 'right';
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
};

const SIZES: Record<Size, { height: number; fontSize: number; iconSize: number; padH: number }> = {
  sm: { height: 40, fontSize: 14, iconSize: 16, padH: 16 },
  md: { height: 52, fontSize: 16, iconSize: 18, padH: 24 },
  lg: { height: 60, fontSize: 18, iconSize: 20, padH: 32 },
};

const VARIANTS: Record<Variant, { bg: string; border: string; text: string; icon: string; hasBottomBorder: boolean; hasOutline: boolean }> = {
  primary:        { bg: colors.primary,    border: colors.primaryDark,    text: colors.white,        icon: colors.white,        hasBottomBorder: true,  hasOutline: false },
  secondary:      { bg: colors.tint,       border: '#356EE7',             text: colors.primaryDeep,  icon: colors.primaryDeep,  hasBottomBorder: true,  hasOutline: false },
  outline:        { bg: 'transparent',     border: 'rgba(255,255,255,0.4)', text: colors.white,       icon: colors.white,        hasBottomBorder: false, hasOutline: true  },
  'outline-dark': { bg: 'transparent',     border: '#C1C6D6',             text: colors.text,         icon: colors.text,         hasBottomBorder: false, hasOutline: true  },
  ghost:          { bg: 'transparent',     border: 'transparent',         text: colors.primary,      icon: colors.primary,      hasBottomBorder: false, hasOutline: false },
  danger:         { bg: colors.danger,     border: '#8B0000',             text: colors.white,        icon: colors.white,        hasBottomBorder: true,  hasOutline: false },
};

export function Button({
  label, onPress, variant = 'primary', size = 'md', icon,
  iconPosition = 'left', disabled, fullWidth, style,
}: Props) {
  const s = SIZES[size];
  const v = VARIANTS[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: v.bg,
          height: s.height,
          paddingHorizontal: s.padH,
          borderBottomColor: v.border,
        },
        v.hasBottomBorder && { borderBottomWidth: 4 },
        v.hasOutline && { borderWidth: 2, borderColor: v.border },
        pressed && v.hasBottomBorder && { borderBottomWidth: 1, marginTop: 3 },
        pressed && !v.hasBottomBorder && { opacity: 0.85 },
        disabled && { opacity: 0.5 },
        fullWidth && { width: '100%' },
        style,
      ]}
    >
      {icon && iconPosition === 'left' && (
        <Ionicons name={icon} size={s.iconSize} color={v.icon} />
      )}
      <Text style={[styles.label, { color: v.text, fontSize: s.fontSize }]}>
        {label}
      </Text>
      {icon && iconPosition === 'right' && (
        <Ionicons name={icon} size={s.iconSize} color={v.icon} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    gap: 8,
  },
  label: {
    fontFamily: fonts.bodySemi,
    textAlign: 'center',
  },
});