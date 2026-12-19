import { apiClient } from '../api/axios';
import { toPage } from '../utils/page';

export const candidateService = {
  async list(page = 0, size = 10) {
    const { data } = await apiClient.get('/api/candidates', { params: { page, size } });
    return toPage(data);
  },
  async search(keyword, page = 0, size = 10) {
    const { data } = await apiClient.get('/api/candidates/search', { params: { keyword, page, size } });
    return toPage(data);
  },
};
