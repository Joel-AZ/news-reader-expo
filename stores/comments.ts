import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { commentsApi } from '@/api/comments';
import { errorKey } from '@/helpers/errors';
import type { ApiComment } from '@/models/comment';
import type { DictKey } from './locale';

type Status = 'idle' | 'loading' | 'success' | 'error';

type CommentsState = {
  items: ApiComment[];
  status: Status;
  error: DictKey | null;
  lastFetchedAt: number | null;
  hasHydrated: boolean;
  fetch: (force?: boolean) => Promise<void>;
  reset: () => void;
  setHasHydrated: (value: boolean) => void;
};

const CACHE_TTL_MS = 5 * 60 * 1000;

export const useCommentsStore = create<CommentsState>()(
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
          const fetched = await commentsApi.list();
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
      name: 'comments-storage',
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
