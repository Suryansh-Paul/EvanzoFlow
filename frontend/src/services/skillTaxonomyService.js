import axios from 'axios';

// Canonical skill source: ESCO (European Skills/Competences taxonomy), public and keyless.
// All external calls live here so the UI never talks to the taxonomy directly.
const client = axios.create({
  baseURL: (import.meta.env.VITE_SKILLS_API_BASE_URL || '/esco-api').replace(/\/$/, ''),
  timeout: 8000,
});

// "Java (computer programming)" -> { name: "Java", detail: "computer programming" }
export function toCanonical(title = '') {
  const clean = title.trim();
  const m = clean.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  const name = (m ? m[1] : clean).trim();
  return { name: name || clean, detail: m ? m[2] : '' };
}

export const MIN_QUERY_LENGTH = 2;

export const skillTaxonomyService = {
  async search(text, { signal, limit = 8 } = {}) {
    const { data } = await client.get('/suggest2', {
      params: { text, language: 'en', type: 'skill', limit },
      signal,
    });
    const rows = data?._embedded?.results || data?.results || [];
    const seen = new Set();
    return rows
      .map((r) => ({ uri: r.uri, ...toCanonical(r.title || r.preferredLabel?.en || '') }))
      .filter((r) => {
        const key = r.name.toLowerCase();
        if (!r.name || seen.has(key)) return false;
        seen.add(key);
        return true;
      });
  },
};
