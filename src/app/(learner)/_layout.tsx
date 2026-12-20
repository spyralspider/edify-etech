import { Stack } from 'expo-router';

export default function LearnerLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="tutor/[id]" />
    </Stack>
  );
}