import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { mockUsers } from '@/constants/mockCredentials';
import type { AuthStatus, Credentials, MockUser, User } from '@/models/auth';
import { useCommentsStore } from './comments';
import { useFavoritesStore } from './favorites';
import type { DictKey } from './locale';
import { useNewsStore } from './news';
import { useUsersStore } from './users';

type RegisterInput = {
  name: string;
  email: string;
  password: string;
};

type AuthState = {
  user: User | null;
  isAuthenticated: boolean;
  status: AuthStatus;
  error: DictKey | null;
  hasHydrated: boolean;
  registeredUsers: MockUser[];
  login: (credentials: Credentials) => Promise<boolean>;
  register: (input: RegisterInput) => Promise<boolean>;
  logout: () => void;
  clearError: () => void;
  setHasHydrated: (value: boolean) => void;
};

const SIMULATED_LATENCY_MS = 500;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      status: 'idle',
      error: null,
      hasHydrated: false,
      registeredUsers: [],
      login: async ({ email, password }) => {
        set({ status: 'loading', error: null });
        await sleep(SIMULATED_LATENCY_MS);
        const normalized = email.trim().toLowerCase();
        const pool = [...mockUsers, ...get().registeredUsers];
        const match = pool.find(
          (u) => u.email.toLowerCase() === normalized && u.password === password,
        );
        if (!match) {
          set({ status: 'error', error: 'login.errors.invalidCredentials' });
          return false;
        }
        const { password: _pw, ...user } = match;
        set({ user, isAuthenticated: true, status: 'idle', error: null });
        return true;
      },
      register: async ({ name, email, password }) => {
        set({ status: 'loading', error: null });
        await sleep(SIMULATED_LATENCY_MS);
        const normalized = email.trim().toLowerCase();
        const pool = [...mockUsers, ...get().registeredUsers];
        if (pool.some((u) => u.email.toLowerCase() === normalized)) {
          set({ status: 'error', error: 'register.errors.emailTaken' });
          return false;
        }
        const newUser: MockUser = {
          id: `u_${Date.now()}`,
          name: name.trim(),
          email: normalized,
          password,
        };
        const registeredUsers = [...get().registeredUsers, newUser];
        const { password: _pw, ...user } = newUser;
        set({
          registeredUsers,
          user,
          isAuthenticated: true,
          status: 'idle',
          error: null,
        });
        return true;
      },
      logout: () => {
        useNewsStore.getState().reset();
        useUsersStore.getState().reset();
        useCommentsStore.getState().reset();
        useFavoritesStore.getState().clear();
        set({ user: null, isAuthenticated: false, status: 'idle', error: null });
      },
      clearError: () => set({ error: null }),
      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        registeredUsers: state.registeredUsers,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
