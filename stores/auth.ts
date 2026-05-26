import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { mockUsers } from '@/constants/mockCredentials';
import type { AuthStatus, Credentials, User } from '@/models/auth';

type AuthState = {
  user: User | null;
  isAuthenticated: boolean;
  status: AuthStatus;
  error: string | null;
  hasHydrated: boolean;
  login: (credentials: Credentials) => Promise<boolean>;
  loginAsGuest: () => void;
  logout: () => void;
  clearError: () => void;
  setHasHydrated: (value: boolean) => void;
};

const GUEST_USER: User = {
  id: 'guest',
  name: 'Guest',
  email: 'guest@news.app',
};

const SIMULATED_LATENCY_MS = 500;

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      status: 'idle',
      error: null,
      hasHydrated: false,
      login: async ({ email, password }) => {
        set({ status: 'loading', error: null });
        await new Promise((resolve) => setTimeout(resolve, SIMULATED_LATENCY_MS));
        const match = mockUsers.find(
          (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password,
        );
        if (!match) {
          set({ status: 'error', error: 'login.errors.invalidCredentials' });
          return false;
        }
        const { password: _pw, ...user } = match;
        set({ user, isAuthenticated: true, status: 'idle', error: null });
        return true;
      },
      loginAsGuest: () =>
        set({ user: GUEST_USER, isAuthenticated: true, status: 'idle', error: null }),
      logout: () => set({ user: null, isAuthenticated: false, status: 'idle', error: null }),
      clearError: () => set({ error: null }),
      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
