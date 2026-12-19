import { apiClient } from '../api/axios';

export const skillService = {
  async list() {
    const { data } = await apiClient.get('/api/skills');
    return Array.isArray(data) ? data : data?.content ?? [];
  },
  async create({ name, category }) {
    const { data } = await apiClient.post('/api/skill', { name, category });
    return data;
  },
  async remove(id) {
    await apiClient.delete(`/api/skill/${id}`);
  },
};
