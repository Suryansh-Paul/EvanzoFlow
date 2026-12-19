import { apiClient } from '../api/axios';
import { toPage } from '../utils/page';

let mineCache = null; // { userId, promise }

const body = (f) => ({
  name: f.name,
  domain: f.domain || null,
  logoUrl: f.logoUrl || null,
  website: f.website || null,
  industry: f.industry || null,
  companySize: f.companySize || null,
  location: f.location || null,
  description: f.description || null,
});

export const companyService = {
  async list(page = 0, size = 10) {
    const { data } = await apiClient.get('/api/companies', { params: { page, size } });
    return toPage(data);
  },
  async search(keyword, page = 0, size = 10) {
    const { data } = await apiClient.get('/api/companies/search', { params: { keyword, page, size } });
    return toPage(data);
  },
  async get(id) {
    try {
      const { data } = await apiClient.get(`/api/company/${id}`);
      return data;
    } catch (err) {
      if (![404, 405].includes(err.response?.status)) throw err;
      // fall back to the public list
      for (let page = 0; page < 10; page += 1) {
        const res = await companyService.list(page, 50);
        const hit = res.content.find((c) => String(c.id) === String(id));
        if (hit) return hit;
        if (res.last || page + 1 >= res.totalPages) break;
      }
      throw err;
    }
  },
  // The employer's company = the one whose ownerId is the signed-in user.
  mine(userId) {
    if (userId == null) return Promise.resolve(null);
    if (mineCache?.userId === userId) return mineCache.promise;
    const promise = (async () => {
      for (let page = 0; page < 20; page += 1) {
        const res = await companyService.list(page, 50);
        const hit = res.content.find((c) => c.ownerId === userId);
        if (hit) return hit;
        if (res.last || page + 1 >= res.totalPages) break;
      }
      return null;
    })();
    mineCache = { userId, promise };
    promise.catch(() => { if (mineCache?.promise === promise) mineCache = null; });
    return promise;
  },
  clearCache() {
    mineCache = null;
  },
  async create(f) {
    const { data } = await apiClient.post('/api/company', body(f));
    companyService.clearCache();
    return data;
  },
  async update(id, f) {
    const { data } = await apiClient.put(`/api/company/${id}`, body(f));
    companyService.clearCache();
    return data;
  },
  async remove(id) {
    await apiClient.delete(`/api/company/${id}`);
    companyService.clearCache();
  },
};
