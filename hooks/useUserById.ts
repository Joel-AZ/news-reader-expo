import { useUsersStore } from '@/stores/users';

export const useUserById = (id?: number | null) =>
  useUsersStore((s) =>
    id == null ? undefined : s.items.find((u) => u.id === id),
  );
