import { Pressable, Text, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radius, spacing } from '@/theme/tokens';

type Provider = 'google' | 'apple' | 'microsoft';

const CONFIG: Record<Provider, { label: string; icon: keyof typeof Ionicons.glyphMap; dark?: boolean }> = {
  google:    { label: 'Continue with Google',    icon: 'logo-google' },
  apple:     { label: 'Continue with Apple',     icon: 'logo-apple',   dark: true },
  microsoft: { label: 'Continue with Microsoft', icon: 'logo-windows' },
};

export function SocialButton({ provider, onPress }: { provider: Provider; onPress: () => void }) {
  const c = CONFIG[provider];
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.button, c.dark && styles.buttonDark, pressed && { opacity: 0.85 }]}
    >
      <View style={styles.content}>
        <Ionicons name={c.icon} size={18} color={c.dark ? colors.white : colors.text} />
        <Text style={[styles.label, c.dark && styles.labelDark]}>{c.label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 42, borderRadius: radius.sm, backgroundColor: colors.white,
    borderWidth: 1, borderColor: colors.borderForm,
    alignItems: 'center', justifyContent: 'center',
  },
  buttonDark: { backgroundColor: colors.black, borderColor: colors.black },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  label: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.text },
  labelDark: { color: colors.white },
});