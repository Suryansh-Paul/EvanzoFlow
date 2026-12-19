import { apiClient } from '../api/axios';

// The backend stores resume *metadata* (name + URL + score). There is no file upload endpoint.
export const resumeService = {
  async list() {
    const { data } = await apiClient.get('/api/resumes');
    return data;
  },
  async create({ fileName, fileUrl, score, userId }) {
    const { data } = await apiClient.post('/api/resume', { fileName, fileUrl, score: score ?? null, userId });
    return data;
  },
  async update(id, { fileName, fileUrl, score, userId }) {
    const { data } = await apiClient.put(`/api/resume/${id}`, { fileName, fileUrl, score: score ?? null, userId });
    return data;
  },
  async remove(id) {
    await apiClient.delete(`/api/resume/${id}`);
  },
};
