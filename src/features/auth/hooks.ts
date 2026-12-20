import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  completeOnboarding,
  fetchMyProfile,
  signInWithEmail,
  signOut,
  signUpWithEmail,
} from './api';
import type { CompleteOnboardingInput, SignUpMeta } from './types';
import { useSession as useSessionContext } from './session';

export { useSession } from './session';

export function useMyProfile() {
  const { session } = useSessionContext();
  return useQuery({
    queryKey: ['profile', session?.user.id],
    queryFn: fetchMyProfile,
    enabled: !!session?.user.id,
  });
}

function invalidateAuthQueries(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: ['profile'] });
  void queryClient.invalidateQueries({ queryKey: ['session'] });
}

export function useSignUpMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      email,
      password,
      meta,
    }: {
      email: string;
      password: string;
      meta: SignUpMeta;
    }) => signUpWithEmail(email, password, meta),
    onSuccess: () => invalidateAuthQueries(queryClient),
  });
}

export function useSignInMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      signInWithEmail(email, password),
    onSuccess: () => invalidateAuthQueries(queryClient),
  });
}

export function useSignOutMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: signOut,
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ['profile'] });
      invalidateAuthQueries(queryClient);
    },
  });
}

export function useCompleteOnboardingMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CompleteOnboardingInput) => completeOnboarding(input),
    onSuccess: () => invalidateAuthQueries(queryClient),
  });
}
