import { apiClient } from '../api/axios';

const pickToken = (data) => (typeof data === 'string' ? data : data?.token || data?.jwt);

export const authService = {
  async login({ email, password }) {
    const { data } = await apiClient.post('/auth/login', { email, password });
    return pickToken(data);
  },
  // role: "CANDIDATE" | "EMPLOYER"
  async register({ name, email, password, role }) {
    const { data } = await apiClient.post('/auth/register', { name, email, password, role });
    return pickToken(data);
  },
};
