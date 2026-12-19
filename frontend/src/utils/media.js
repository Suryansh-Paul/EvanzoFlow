const MEDIA_BASE = (import.meta.env.VITE_MEDIA_BASE_URL || 'http://localhost:8080').replace(/\/$/, '');

// Turns whatever the backend stored (absolute URL, "/uploads/…", "uploads\\resumes\\a.docx",
// "C:\\Projects\\App\\uploads\\resumes\\a.docx", a bare domain…) into a URL the browser can open.
// `dir` ("resumes" | "profile-photos") is only used to rebuild a path for drive-letter paths that lack "uploads/".
export function formatMediaUrl(rawUrl, dir) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const raw = rawUrl.trim();
  if (!raw) return '';
  if (/^(https?:|blob:|data:)/i.test(raw)) return raw;

  const path = raw.replace(/\\/g, '/');
  const uploads = path.match(/(?:^|\/)(uploads\/.*)$/i);
  if (uploads) return `${MEDIA_BASE}/${uploads[1].replace(/^\/+/, '')}`;

  if (/^[a-zA-Z]:\//.test(path) || path.startsWith('//')) {
    const file = path.split('/').filter(Boolean).pop();
    return `${MEDIA_BASE}/uploads/${dir ? `${dir}/` : ''}${file}`;
  }
  if (/^(www\.)?[\w-]+(\.[\w-]+)+(\/|$)/.test(path) && !path.startsWith('/')) return `https://${path}`;
  return `${MEDIA_BASE}/${path.replace(/^\/+/, '')}`;
}

export const withCacheBust = (url) => (url && !url.startsWith('blob:') && !url.startsWith('data:') ? `${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}` : url);
