import { apiClient } from './client';
import type { News } from '@/models/news';

export const newsApi = {
  list: async (): Promise<News[]> => {
    const { data } = await apiClient.get<News[]>('/posts');
    return data;
  },
  byId: async (id: number | string): Promise<News> => {
    const { data } = await apiClient.get<News>(`/posts/${id}`);
    return data;
  },
};
