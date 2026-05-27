import { apiClient } from './client';
import type { ApiComment } from '@/models/comment';

export const commentsApi = {
  list: async (): Promise<ApiComment[]> => {
    const { data } = await apiClient.get<ApiComment[]>('/comments');
    return data;
  },
  byId: async (id: number | string): Promise<ApiComment> => {
    const { data } = await apiClient.get<ApiComment>(`/comments/${id}`);
    return data;
  },
};
