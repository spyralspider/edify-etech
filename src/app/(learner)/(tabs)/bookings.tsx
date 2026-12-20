import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TopAppBar } from '@/components/ui/TopAppBar';
import { EmptyState } from '@/components/ui/EmptyState';
import { colors } from '@/theme/tokens';

export default function BookingsScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }} edges={['top']}>
      <TopAppBar />
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <EmptyState
          icon="calendar-outline"
          title="No bookings yet"
          subtitle="Your sessions will appear here."
        />
      </View>
    </SafeAreaView>
  );
}