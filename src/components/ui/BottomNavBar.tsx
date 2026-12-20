import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { colors, fonts, spacing } from '@/theme/tokens';

type BottomTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const TAB_CONFIG: Record<
  string,
  { label: string; icon: keyof typeof Ionicons.glyphMap; iconActive: keyof typeof Ionicons.glyphMap; badge?: number }
> = {
  home:     { label: 'Home',     icon: 'home-outline',       iconActive: 'home' },
  search:   { label: 'Search',   icon: 'search-outline',     iconActive: 'search' },
  bookings: { label: 'Bookings', icon: 'calendar-outline',   iconActive: 'calendar' },
  messages: { label: 'Messages', icon: 'chatbubble-outline', iconActive: 'chatbubble', badge: 2 },
  profile:  { label: 'Profile',  icon: 'person-outline',     iconActive: 'person' },
};

export function BottomNavBar({ state, emitter: tabEmitter, navigateToTab }: BottomTabBarProps) {
  return (
    <View style={styles.container}>
      {state.routes.map((route, index) => {
        const config = TAB_CONFIG[route.name];
        if (!config) return null;
        const isFocused = state.index === index;

        const onPress = () => {
          const event = tabEmitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!isFocused && !event.defaultPrevented) navigateToTab(route.key);
        };

        return (
          <Pressable key={route.key} onPress={onPress} style={[styles.tab, isFocused && styles.tabActive]}>
            <View>
              <Ionicons
                name={isFocused ? config.iconActive : config.icon}
                size={20}
                color={isFocused ? colors.primary : colors.textSubtle}
              />
              {config.badge ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{config.badge}</Text>
                </View>
              ) : null}
            </View>
            <Text style={[styles.label, isFocused && styles.labelActive]}>{config.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center',
    paddingHorizontal: spacing.lg, paddingTop: 8, paddingBottom: 24,
    backgroundColor: colors.white, borderTopWidth: 2, borderTopColor: colors.borderLighter,
    borderTopLeftRadius: 16, borderTopRightRadius: 16,
  },
  tab: { flexDirection: 'column', alignItems: 'center', gap: 4, paddingVertical: 8, paddingHorizontal: 12, flex: 1 },
  tabActive: { borderTopWidth: 4, borderTopColor: colors.primary },
  label: {
    fontFamily: fonts.body, fontSize: 10, letterSpacing: 0.5,
    textTransform: 'uppercase', color: colors.textSubtle,
  },
  labelActive: { color: colors.primary },
  badge: {
    position: 'absolute', top: -4, right: -8,
    minWidth: 16, height: 16, paddingHorizontal: 4, borderRadius: 8,
    backgroundColor: colors.danger, alignItems: 'center', justifyContent: 'center',
  },
  badgeText: { fontFamily: fonts.bodyBold, fontSize: 9, color: colors.white },
});