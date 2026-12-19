import { apiClient } from '../api/axios';
import { toPage } from '../utils/page';

export const jobService = {
  async list(page = 0, size = 10) {
    const { data } = await apiClient.get('/api/jobs', { params: { page, size } });
    return toPage(data);
  },
  async search(keyword, page = 0, size = 10) {
    const { data } = await apiClient.get('/api/jobs/search', { params: { keyword, page, size } });
    return toPage(data);
  },
  async get(id) {
    const { data } = await apiClient.get(`/api/job/${id}`);
    return data;
  },
  async create(payload) {
    const { data } = await apiClient.post('/api/job', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await apiClient.put(`/api/job/${id}`, payload);
    return data;
  },
  async remove(id) {
    await apiClient.delete(`/api/job/${id}`);
  },
  // No "jobs for my company" endpoint: page through /api/jobs and filter by companyId.
  async listForCompany(companyId, { maxPages = 10, size = 50 } = {}) {
    const out = [];
    for (let page = 0; page < maxPages; page += 1) {
      const res = await jobService.list(page, size);
      out.push(...res.content.filter((j) => j.companyId === companyId));
      if (res.last || page + 1 >= res.totalPages) break;
    }
    return out;
  },
};
