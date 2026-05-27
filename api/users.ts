import { apiClient } from './client';
import type { ApiUser } from '@/models/user';

export const usersApi = {
  list: async (): Promise<ApiUser[]> => {
    const { data } = await apiClient.get<ApiUser[]>('/users');
    return data;
  },
  byId: async (id: number | string): Promise<ApiUser> => {
    const { data } = await apiClient.get<ApiUser>(`/users/${id}`);
    return data;
  },
};
