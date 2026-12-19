import { apiClient } from '../api/axios';
import { num } from '../utils/format';

const orNull = (v) => (v === '' || v === undefined ? null : v);

export const applicationService = {
  async mine() {
    const { data } = await apiClient.get('/api/applications/me');
    return Array.isArray(data) ? data : data?.content ?? [];
  },
  async byJob(jobId) {
    const { data } = await apiClient.get(`/api/applications/job/${jobId}`);
    return Array.isArray(data) ? data : data?.content ?? [];
  },
  async get(id) {
    const { data } = await apiClient.get(`/api/application/${id}`);
    return data;
  },
  async create(f) {
    const body = {
      jobId: f.jobId,
      notes: orNull(f.notes),
      tenthPercentage: num(f.tenthPercentage) ?? null,
      twelfthPercentage: num(f.twelfthPercentage) ?? null,
      highestEducation: orNull(f.highestEducation),
      collegeName: orNull(f.collegeName),
      currentCgpa: num(f.currentCgpa) ?? null,
      resumeLink: orNull(f.resumeLink),
    };
    const { data } = await apiClient.post('/api/application', body);
    return data;
  },
  async updateStatus(id, { status, notes }) {
    const { data } = await apiClient.put(`/api/application/${id}/status`, { status, notes: orNull(notes) });
    return data;
  },
  async remove(id) {
    await apiClient.delete(`/api/application/${id}`);
  },
};
