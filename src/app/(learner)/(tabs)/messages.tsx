import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TopAppBar } from '@/components/ui/TopAppBar';
import { EmptyState } from '@/components/ui/EmptyState';
import { colors } from '@/theme/tokens';

export default function MessagesScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }} edges={['top']}>
      <TopAppBar />
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <EmptyState
          icon="chatbubble-outline"
          title="No messages yet"
          subtitle="Chat with your tutors here."
        />
      </View>
    </SafeAreaView>
  );
}