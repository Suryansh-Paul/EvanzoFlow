import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// The Spring Boot backend does not configure CORS on /auth/** and Spring Security
// blocks unauthenticated preflight requests. In development we therefore proxy
// /api and /auth through Vite so the browser only ever talks to one origin.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.VITE_PROXY_TARGET || 'http://localhost:8080';
  const proxy = {
    '/api': { target, changeOrigin: false },
    '/auth': { target, changeOrigin: false },
    // ESCO skills taxonomy (public, no API key). Proxied to avoid browser CORS issues.
    '/esco-api': {
      target: 'https://ec.europa.eu',
      changeOrigin: true,
      secure: true,
      rewrite: (path) => path.replace(/^\/esco-api/, '/esco/api'),
    },
  };
  return {
    plugins: [react()],
    server: { port: 5173, proxy },
    preview: { port: 4173, proxy },
  };
});
