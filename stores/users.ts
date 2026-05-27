import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { usersApi } from '@/api/users';
import { errorKey } from '@/helpers/errors';
import type { ApiUser } from '@/models/user';
import type { DictKey } from './locale';

type Status = 'idle' | 'loading' | 'success' | 'error';

type UsersState = {
  items: ApiUser[];
  status: Status;
  error: DictKey | null;
  lastFetchedAt: number | null;
  hasHydrated: boolean;
  fetch: (force?: boolean) => Promise<void>;
  reset: () => void;
  setHasHydrated: (value: boolean) => void;
};

const CACHE_TTL_MS = 5 * 60 * 1000;

export const useUsersStore = create<UsersState>()(
  persist(
    (set, get) => ({
      items: [],
      status: 'idle',
      error: null,
      lastFetchedAt: null,
      hasHydrated: false,
      fetch: async (force = false) => {
        const { lastFetchedAt, items } = get();
        const isFresh =
          lastFetchedAt !== null && Date.now() - lastFetchedAt < CACHE_TTL_MS;
        if (!force && isFresh && items.length > 0) return;

        set({ status: 'loading', error: null });
        try {
          const fetched = await usersApi.list();
          set({ items: fetched, status: 'success', lastFetchedAt: Date.now() });
        } catch (e) {
          set({ status: 'error', error: errorKey(e) });
        }
      },
      reset: () =>
        set({ items: [], status: 'idle', error: null, lastFetchedAt: null }),
      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: 'users-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        items: state.items,
        lastFetchedAt: state.lastFetchedAt,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
