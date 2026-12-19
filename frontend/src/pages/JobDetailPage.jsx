import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Briefcase, CalendarDays, Check, Clock, GraduationCap, MapPin, Pencil, Trash2, Users, Wallet } from 'lucide-react';
import Button from '../components/common/Button';
import Badge, { ApplicationStatusBadge } from '../components/common/Badge';
import ConfirmDialog from '../components/common/ConfirmDialog';
import ErrorState from '../components/common/ErrorState';
import { Skeleton } from '../components/common/Skeleton';
import CompanyLogo, { VerifiedBadge } from '../components/companies/CompanyLogo';
import ApplyButton from '../components/jobs/ApplyButton';
import JobFormModal from '../components/jobs/JobFormModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useAsync } from '../hooks/useAsync';
import { useMyCompany } from '../hooks/useMyCompany';
import { applicationService } from '../services/applicationService';
import { jobService } from '../services/jobService';
import { formatDate } from '../utils/date';
import { formatExperience, formatSalary, jobTypeLabel, splitSkills, workModeLabel } from '../utils/format';

function Fact({ icon: Icon, label, value }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3">
      <Icon size={15} className="mt-0.5 shrink-0 text-fg-3" />
      <div><dt className="text-xs text-fg-3">{label}</dt><dd className="mt-0.5 text-sm text-fg">{value}</dd></div>
    </div>
  );
}

export default function JobDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { isAuthenticated, isCandidate, isEmployer } = useAuth();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const myCompany = useMyCompany().data;

  const { data: job, loading, error, reload } = useAsync(() => jobService.get(id), [id]);
  // Duplicate-apply guard: check the candidate's own applications.
  const mine = useAsync(() => applicationService.mine(), [id], { enabled: isCandidate });
  const existing = mine.data?.find((a) => String(a.jobId) === String(id));

  const back = <Link to={isEmployer ? '/companies' : '/jobs'} className="mb-8 inline-flex items-center gap-2 text-sm text-fg-3 transition-colors hover:text-fg"><ArrowLeft size={15} />{isEmployer ? 'Companies' : 'All jobs'}</Link>;

  if (loading) return <>{back}<Skeleton className="h-4 w-32" /><Skeleton className="mt-4 h-10 w-2/3" /><Skeleton className="mt-6 h-4 w-1/2" /><Skeleton className="mt-10 h-56 w-full" /></>;
  if (error) return <>{back}<ErrorState error={error} onRetry={reload} message={error.response?.status === 404 ? 'This job no longer exists or was removed.' : undefined} /></>;

  const isOwner = isEmployer && myCompany && myCompany.id === job.companyId;
  const skills = splitSkills(job.requiredSkills);
  const deadline = job.applicationDeadline ? new Date(`${String(job.applicationDeadline).slice(0, 10)}T23:59:59`) : null;
  const expired = deadline && !Number.isNaN(deadline.getTime()) && deadline.getTime() < Date.now();
  const closed = job.active === false || expired;

  const remove = async () => {
    await jobService.remove(job.id);
    toast.success('Job deleted.');
    navigate('/manage-jobs', { replace: true });
  };

  return (
    <>
      {back}
      <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
        <article>
          <div className="flex items-center gap-4">
            <CompanyLogo name={job.companyName} url={job.companyLogoUrl} size={52} />
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-sm text-fg-2">
                <Link to={`/companies/${job.companyId}`} className="truncate hover:text-fg hover:underline">{job.companyName || 'Company'}</Link>
                {job.companyVerified && <VerifiedBadge />}
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-fg-3"><MapPin size={12} />{job.location}</p>
            </div>
          </div>
          <h1 className="display-sans mt-7 text-[34px] text-fg sm:text-[46px]">{job.title}</h1>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Badge>{jobTypeLabel(job.jobType)}</Badge>
            {job.workMode && <Badge>{workModeLabel(job.workMode)}</Badge>}
            {closed && <Badge tone="red">Closed</Badge>}
          </div>

          <div className="mt-10 border-t border-line pt-10">
            <h2 className="eyebrow mb-5">About the role</h2>
            <p className="max-w-2xl whitespace-pre-wrap text-[15.5px] leading-8 text-fg-2">{job.description}</p>
          </div>
          {skills.length > 0 && (
            <div className="mt-10 border-t border-line pt-10">
              <h2 className="eyebrow mb-5">Required skills</h2>
              <ul className="flex flex-wrap gap-2">{skills.map((s) => <li key={s}><Badge className="px-3 py-1 text-xs">{s}</Badge></li>)}</ul>
            </div>
          )}
        </article>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="surface space-y-6 p-6">
            {!isEmployer && (
              existing ? (
                <div>
                  <p className="flex items-center gap-2 text-sm font-medium text-fg"><Check size={15} />You’ve applied</p>
                  <div className="mt-3 flex items-center gap-3 text-sm text-fg-2">Status <ApplicationStatusBadge status={existing.status} /></div>
                  <Button className="mt-5 w-full" onClick={() => navigate('/applications')}>View my applications</Button>
                </div>
              ) : (
                <div>
                  <ApplyButton job={job} size="lg" className="w-full" label={closed ? 'Applications closed' : isAuthenticated ? 'Apply now' : 'Sign in to apply'} disabled={closed} onApplied={() => mine.reload({ silent: true })} />
                  <p className="mt-3 text-xs leading-relaxed text-fg-3">{isAuthenticated ? 'Your academic snapshot is pre-filled from your profile.' : 'You’ll be asked to sign in first.'}</p>
                </div>
              )
            )}
            {isEmployer && (
              isOwner ? (
                <div className="space-y-2.5">
                  <Button variant="primary" className="w-full" icon={Users} onClick={() => navigate(`/applications?job=${job.id}`)}>View applicants</Button>
                  <Button className="w-full" icon={Pencil} onClick={() => setEditOpen(true)}>Edit job</Button>
                  <Button variant="danger" className="w-full" icon={Trash2} onClick={() => setDeleteOpen(true)}>Delete job</Button>
                </div>
              ) : <p className="text-sm leading-relaxed text-fg-2">This listing belongs to another employer. You can view it, but only its owner can manage it.</p>
            )}
            <dl className="space-y-4 border-t border-line pt-6">
              <Fact icon={Wallet} label="Salary" value={formatSalary(job.minSalary, job.maxSalary)} />
              <Fact icon={Clock} label="Experience" value={formatExperience(job.experienceRequired)} />
              <Fact icon={GraduationCap} label="Minimum CGPA" value={job.minCgpa != null ? String(job.minCgpa) : ''} />
              <Fact icon={Briefcase} label="Type" value={[jobTypeLabel(job.jobType), workModeLabel(job.workMode)].filter(Boolean).join(' · ')} />
              <Fact icon={CalendarDays} label="Apply by" value={job.applicationDeadline ? formatDate(job.applicationDeadline) : ''} />
              <Fact icon={CalendarDays} label="Posted" value={job.createdAt ? formatDate(job.createdAt) : ''} />
            </dl>
          </div>
        </aside>
      </div>

      {isOwner && (
        <>
          <JobFormModal open={editOpen} onClose={() => setEditOpen(false)} job={job} onSaved={() => reload({ silent: true })} />
          <ConfirmDialog open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete this job?" description="The listing will be removed for everyone. If candidates have already applied, the server may refuse to delete it. This can’t be undone." confirmLabel="Delete job" onConfirm={remove} />
        </>
      )}
    </>
  );
}
