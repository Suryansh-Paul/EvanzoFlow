import { Link } from 'react-router-dom';
import { Briefcase, Clock, MapPin, Wallet } from 'lucide-react';
import CompanyLogo, { VerifiedBadge } from '../companies/CompanyLogo';
import ApplyButton from './ApplyButton';
import CheckMatchButton from '../ai/CheckMatchButton';
import { formatExperience, formatSalary, jobTypeLabel, splitSkills, workModeLabel } from '../../utils/format';
import { timeAgo } from '../../utils/date';

function Meta({ icon: Icon, children }) {
  if (!children) return null;
  return <span className="flex items-center gap-1.5">{Icon && <Icon size={13} aria-hidden="true" />}{children}</span>;
}

// Whole card is clickable via the stretched title link; Apply sits above it.
export default function JobCard({ job, onApplied, compact = false }) {
  const skills = splitSkills(job.requiredSkills);
  const salary = formatSalary(job.minSalary, job.maxSalary);
  const exp = formatExperience(job.experienceRequired);
  return (
    <article className={`surface-interactive group relative flex flex-col ${compact ? 'p-5' : 'p-6'} hover:-translate-y-0.5`}>
      <div className="flex items-start gap-4">
        <CompanyLogo name={job.companyName} url={job.companyLogoUrl} size={44} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[13px] text-fg-3">
            <span className="truncate">{job.companyName || 'Company'}</span>
            {job.companyVerified && <VerifiedBadge />}
          </p>
          <h3 className="mt-0.5 truncate text-[17px] font-medium text-fg">
            <Link to={`/jobs/${job.id}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">{job.title}</Link>
          </h3>
        </div>
        <div className="relative z-10 flex shrink-0 items-center gap-2"><CheckMatchButton job={job} /><ApplyButton job={job} onApplied={onApplied} /></div>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-fg-3">
        <Meta icon={MapPin}>{job.location}</Meta>
        <Meta icon={Briefcase}>{[jobTypeLabel(job.jobType), workModeLabel(job.workMode)].filter(Boolean).join(' · ')}</Meta>
        <Meta icon={Wallet}>{salary}</Meta>
        <Meta icon={Clock}>{exp}</Meta>
      </div>

      {skills.length > 0 && (
        <ul className="mt-3.5 flex flex-wrap gap-1.5" aria-label="Required skills">
          {skills.slice(0, 5).map((s) => <li key={s} className="pill">{s}</li>)}
          {skills.length > 5 && <li className="pill text-fg-3">+{skills.length - 5}</li>}
        </ul>
      )}
      {job.createdAt && <p className="mt-3.5 text-xs text-fg-3">{timeAgo(job.createdAt)}</p>}
    </article>
  );
}
