export function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

// "SCREENING" -> "Screening"
export function titleCase(value = '') {
  return value.toString().toLowerCase().replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

export function ensureUrl(url = '') {
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

export function hostname(url = '') {
  try {
    return new URL(ensureUrl(url)).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

const JOB_TYPE = { FULL_TIME: 'Full-time', INTERNSHIP: 'Internship', CONTRACT: 'Contract' };
const WORK_MODE = { REMOTE: 'Remote', HYBRID: 'Hybrid', ONSITE: 'On-site' };
export const jobTypeLabel = (v) => (v ? JOB_TYPE[v] || titleCase(v) : '');
export const workModeLabel = (v) => (v ? WORK_MODE[v] || titleCase(v) : '');

// "React, Node.js ,SQL" -> ['React','Node.js','SQL']
export function splitSkills(value) {
  if (Array.isArray(value)) return value.map((v) => (typeof v === 'string' ? v : v?.name)).filter(Boolean);
  return String(value || '').split(',').map((s) => s.trim()).filter(Boolean);
}

const has = (n) => n !== null && n !== undefined && n !== '' && !Number.isNaN(Number(n));
export function formatSalary(min, max) {
  if (has(min) && has(max)) return `${Number(min)}–${Number(max)} LPA`;
  if (has(max)) return `Up to ${Number(max)} LPA`;
  if (has(min)) return `${Number(min)}+ LPA`;
  return '';
}

export function formatExperience(v) {
  if (v === null || v === undefined || v === '') return '';
  if (has(v)) return Number(v) === 0 ? 'Fresher' : `${Number(v)}+ yrs`;
  return String(v);
}

// Number or undefined (never NaN / empty string) for request bodies.
export function num(v) {
  return has(v) ? Number(v) : undefined;
}
export function humanize(key = '') {
  return key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}
