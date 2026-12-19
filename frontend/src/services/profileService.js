import { apiClient } from '../api/axios';
import { formatMediaUrl } from '../utils/media';

// Lombok + Jackson may expose `isOnboarded` as `onboarded`; accept either.
export function normalizeProfile(p = {}) {
  return {
    ...p,
    onboarded: Boolean(p.onboarded ?? p.isOnboarded),
    profileImageUrl: formatMediaUrl(p.profileImageUrl, 'profile-photos') || null,
    skills: (p.skills || []).map((s) => (typeof s === 'string' ? s : s?.name)).filter(Boolean),
  };
}

const clean = (obj) => Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined));

export const profileService = {
  async me() {
    const { data } = await apiClient.get('/api/profile/me');
    return normalizeProfile(data);
  },
  // Partial update. Pass skillIds only when skills changed.
  async update(fields) {
    const { data } = await apiClient.put('/api/profile/me', clean(fields));
    return normalizeProfile(data);
  },
  async completeOnboarding(fields) {
    await apiClient.post('/api/profile/onboarding', clean(fields));
  },
  async uploadPicture(file) {
    const form = new FormData();
    form.append('file', file);
    const { data } = await apiClient.post('/api/profile/me/picture', form);
    return data; // profile object, or just the stored URL; the caller normalises
  },
  async deleteAccount() {
    await apiClient.delete('/api/profile/me');
  },
};
