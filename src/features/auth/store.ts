import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Role } from './types';

export type { Role } from './types';

export type RegistrationDraft = {
  email: string;
  firstName: string;
  lastName: string;
  birthdate: string;
  gender: string;
  university: string;
  degree: string;
  yearLevel: string;
  interests: string[];
  universityEmail: string;
};

const emptyDraft: RegistrationDraft = {
  email: '',
  firstName: '',
  lastName: '',
  birthdate: '',
  gender: '',
  university: '',
  degree: '',
  yearLevel: '',
  interests: [],
  universityEmail: '',
};

type AuthState = {
  role: Role | null;
  draft: RegistrationDraft;
  setRole: (role: Role) => void;
  updateDraft: (draft: Partial<RegistrationDraft>) => void;
  reset: () => void;
};

type PersistedAuthState = Pick<AuthState, 'role' | 'draft'>;

export const useAuthStore = create<AuthState>()(
  persist<AuthState, [], [], PersistedAuthState>(
    (set) => ({
      role: null,
      draft: emptyDraft,
      setRole: (role) => set({ role }),
      updateDraft: (draft) => set((state) => ({ draft: { ...state.draft, ...draft } })),
      reset: () => set({ role: null, draft: emptyDraft }),
    }),
    {
      name: 'edify-registration-draft',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ role, draft }) => ({ role, draft }),
    },
  ),
);