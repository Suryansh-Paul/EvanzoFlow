import { apiClient } from '../api/axios';

const pickAuth = (data) => {
  if (typeof data === 'string') return { token: data, profile: null };
  return {
    token: data?.token || data?.jwt || null,
    profile: data?.profile || null,
  };
};

export const authService = {
  async login({ email, password }) {
    const { data } = await apiClient.post('/auth/login', { email, password });
    return pickAuth(data);
  },
  // role: "CANDIDATE" | "EMPLOYER"
  async register({ name, email, password, role }) {
    const { data } = await apiClient.post('/auth/register', { name, email, password, role });
    return pickAuth(data);
  },
};
