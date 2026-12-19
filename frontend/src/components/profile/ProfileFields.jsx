import { Input, Textarea } from '../common/Field';

// Role-aware profile inputs shared by onboarding and edit-profile.
// `form` / `set` / `errors` come from the parent; field names match the backend profile contract.
export function BasicsFields({ form, set, errors = {}, employer }) {
  return (
    <div className="space-y-5">
      <Input label="Headline" maxLength={120} placeholder={employer ? 'Talent Lead at Acme' : 'Full-stack developer'} value={form.headline} onChange={set('headline')} error={errors.headline} />
      <Textarea label="Bio" rows={4} value={form.bio} onChange={set('bio')} error={errors.bio} placeholder="What you do and what you’re looking for." />
      <div className="grid gap-5 sm:grid-cols-2">
        <Input label="Location" placeholder="City, Country" value={form.location} onChange={set('location')} error={errors.location} />
        <Input label="Phone number" type="tel" value={form.phoneNumber} onChange={set('phoneNumber')} error={errors.phoneNumber} />
      </div>
      {employer && <Input label="Recruiter title" required placeholder="Senior Technical Recruiter" value={form.recruiterTitle} onChange={set('recruiterTitle')} error={errors.recruiterTitle} />}
    </div>
  );
}

export function EducationFields({ form, set, errors = {} }) {
  const n = { type: 'number', step: '0.01', min: '0' };
  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Input label="Highest education" required placeholder="B.Tech Computer Science" value={form.highestEducation} onChange={set('highestEducation')} error={errors.highestEducation} />
        <Input label="College" required value={form.collegeName} onChange={set('collegeName')} error={errors.collegeName} />
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <Input label="Current CGPA" {...n} max="10" value={form.currentCgpa} onChange={set('currentCgpa')} error={errors.currentCgpa} />
        <Input label="Graduation year" type="number" min="1980" max="2100" value={form.graduationYear} onChange={set('graduationYear')} error={errors.graduationYear} />
        <Input label="School" value={form.schoolName} onChange={set('schoolName')} error={errors.schoolName} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Input label="10th percentage" {...n} max="100" value={form.tenthPercentage} onChange={set('tenthPercentage')} error={errors.tenthPercentage} />
        <Input label="12th percentage" {...n} max="100" value={form.twelfthPercentage} onChange={set('twelfthPercentage')} error={errors.twelfthPercentage} />
      </div>
    </div>
  );
}

export function LinkFields({ form, set, errors = {} }) {
  return (
    <div className="space-y-5">
      <Input label="Resume link" placeholder="https://…" value={form.resumeLink} onChange={set('resumeLink')} error={errors.resumeLink} />
      <div className="grid gap-5 sm:grid-cols-3">
        <Input label="GitHub" placeholder="https://github.com/…" value={form.githubUrl} onChange={set('githubUrl')} error={errors.githubUrl} />
        <Input label="LinkedIn" placeholder="https://linkedin.com/in/…" value={form.linkedinUrl} onChange={set('linkedinUrl')} error={errors.linkedinUrl} />
        <Input label="Portfolio" placeholder="https://…" value={form.portfolioUrl} onChange={set('portfolioUrl')} error={errors.portfolioUrl} />
      </div>
    </div>
  );
}

const TEXT = ['headline', 'bio', 'location', 'phoneNumber', 'recruiterTitle', 'highestEducation', 'collegeName', 'schoolName', 'resumeLink', 'githubUrl', 'linkedinUrl', 'portfolioUrl'];
const NUM = ['currentCgpa', 'graduationYear', 'tenthPercentage', 'twelfthPercentage'];

export const formFromProfile = (p = {}) => Object.fromEntries([...TEXT, ...NUM].map((k) => [k, p[k] ?? '']));

// Text -> trimmed string (or null), numbers -> number (or null).
export function payloadFromForm(form, employer) {
  const out = {};
  const keys = employer ? ['headline', 'bio', 'location', 'phoneNumber', 'recruiterTitle'] : [...TEXT.filter((k) => k !== 'recruiterTitle'), ...NUM];
  keys.forEach((k) => {
    const v = form[k];
    if (NUM.includes(k)) out[k] = v === '' || v == null || Number.isNaN(Number(v)) ? null : Number(v);
    else out[k] = String(v ?? '').trim() || null;
  });
  return out;
}
