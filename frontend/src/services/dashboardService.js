import { apiClient } from '../api/axios';

export const dashboardService = {
  async stats() {
    const { data } = await apiClient.get('/api/dashboard/stats');
    return data;
  },
};
