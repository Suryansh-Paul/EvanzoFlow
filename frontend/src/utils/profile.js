const filled = (v) => Boolean(String(v ?? '').trim());
const CANDIDATE = [
  { key: 'headline', label: 'Add a headline', done: (p) => filled(p.headline) },
  { key: 'bio', label: 'Write a short bio', done: (p) => filled(p.bio) },
  { key: 'location', label: 'Set your location', done: (p) => filled(p.location) },
  { key: 'education', label: 'Add your education and college', done: (p) => filled(p.highestEducation) && filled(p.collegeName) },
  { key: 'skills', label: 'Add at least one skill', done: (p) => (p.skills?.length || 0) > 0 },
  { key: 'resume', label: 'Link your resume', done: (p) => filled(p.resumeLink) },
  { key: 'photo', label: 'Upload a profile photo', done: (p) => filled(p.profileImageUrl) },
];
const EMPLOYER = [
  { key: 'headline', label: 'Add a headline', done: (p) => filled(p.headline) },
  { key: 'bio', label: 'Write a short bio', done: (p) => filled(p.bio) },
  { key: 'location', label: 'Set your location', done: (p) => filled(p.location) },
  { key: 'recruiter', label: 'Add your recruiter title', done: (p) => filled(p.recruiterTitle) },
  { key: 'photo', label: 'Upload a profile photo', done: (p) => filled(p.profileImageUrl) },
];

// Prefers the server's profileCompletionPercentage; the checklist is a local hint only.
export function profileCompletion(profile = {}) {
  const fields = profile.role === 'EMPLOYER' ? EMPLOYER : CANDIDATE;
  const items = fields.map((f) => ({ ...f, complete: f.done(profile) }));
  const done = items.filter((i) => i.complete).length;
  const server = Number(profile.profileCompletionPercentage);
  const percent = Number.isFinite(server) && profile.profileCompletionPercentage != null ? Math.max(0, Math.min(100, Math.round(server))) : Math.round((done / items.length) * 100);
  return { percent, items, missing: items.filter((i) => !i.complete) };
}
