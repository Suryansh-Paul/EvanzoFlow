import axios from 'axios';
import { tokenStore } from './tokenStore';
import { isTokenExpired } from '../utils/jwt';
import { parseApiError } from '../utils/errors';

export const UNAUTHORIZED_EVENT = 'evanzoflow:unauthorized';

// Backend origin. Defaults to the Spring Boot API on http://localhost:8080.
// The shipped .env sets VITE_API_BASE_URL empty so that in development Vite proxies
// /api, /auth and /images to http://localhost:8080 (avoids missing-CORS preflight failures).
// Remove that line (or set it explicitly) to call the backend directly from the browser.
const envBase = import.meta.env.VITE_API_BASE_URL;
const baseURL = (envBase === undefined ? 'http://localhost:8080' : envBase).replace(/\/$/, '');

export const apiClient = axios.create({
  baseURL,
  timeout: 60000,
  headers: { Accept: 'application/json' },
});

const isAuthEndpoint = (url = '') => url.startsWith('/auth/');

apiClient.interceptors.request.use((config) => {
  if (isAuthEndpoint(config.url)) return config;
  const token = tokenStore.get();
  if (token) {
    if (isTokenExpired(token)) {
      tokenStore.clear();
      window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
      return Promise.reject(Object.assign(new Error('Session expired'), { sessionExpired: true }));
    }
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401 && !isAuthEndpoint(error.config?.url)) {
      tokenStore.clear();
      window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
    }
    error.parsed = error.sessionExpired
      ? { message: 'Your session has expired. Please sign in again.', status: 401, fieldErrors: {} }
      : parseApiError(error);
    return Promise.reject(error);
  },
);

// Resolves backend-hosted images (profile pictures). Absolute URLs are used as returned.
export function resolveAssetUrl(url) {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  return `${baseURL}${url.startsWith('/') ? '' : '/'}${url}`;
}

export default apiClient;
