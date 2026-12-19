import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarPlus, FileText, Trash2 } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Avatar from '../components/common/Avatar';
import { Select } from '../components/common/Field';
import { ApplicationStatusBadge } from '../components/common/Badge';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { SkeletonList } from '../components/common/Skeleton';
import PipelineStepper from '../components/applications/PipelineStepper';
import InterviewFormModal from '../components/interviews/InterviewFormModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useAsync } from '../hooks/useAsync';
import { useMyCompany } from '../hooks/useMyCompany';
import { applicationService } from '../services/applicationService';
import { jobService } from '../services/jobService';
import ScreenDrawer from '../components/ai/ScreenDrawer';
import StatusModal from '../components/applications/StatusModal';
import { ExternalLink } from 'lucide-react';
import { formatMediaUrl } from '../utils/media';
import { APPLICATION_STATUSES } from '../constants';
import { formatDate, parseApiDate } from '../utils/date';
import { errorMessage } from '../utils/errors';
import { titleCase } from '../utils/format';

function Snapshot({ app }) {
  const items = [
    ['Education', app.highestEducation], ['College', app.collegeName],
    ['CGPA', app.currentCgpa], ['10th', app.tenthPercentage != null ? `${app.tenthPercentage}%` : null], ['12th', app.twelfthPercentage != null ? `${app.twelfthPercentage}%` : null],
  ].filter(([, v]) => v !== null && v !== undefined && v !== '');
  if (!items.length && !app.resumeLink) return null;
  return (
    <dl className="mt-5 flex flex-wrap gap-x-7 gap-y-3 border-t border-line pt-5 text-sm">
      {items.map(([k, v]) => <div key={k}><dt className="text-[11px] uppercase tracking-wider text-fg-3">{k}</dt><dd className="mt-0.5 text-fg-2">{v}</dd></div>)}
      {app.resumeLink && <div><dt className="text-[11px] uppercase tracking-wider text-fg-3">Resume</dt><dd className="mt-0.5"><a href={formatMediaUrl(app.resumeLink, 'resumes')} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-white hover:underline">Open<ExternalLink size={12} /></a></dd></div>}
    </dl>
  );
}

/* ------------------------------- Candidate ------------------------------- */

function CandidateApplications() {
  const [filter, setFilter] = useState('ALL');
  const { data, loading, error, reload } = useAsync(async () => {
    const apps = await applicationService.mine();
    return apps.sort((a, b) => (parseApiDate(b.appliedAt)?.getTime() ?? 0) - (parseApiDate(a.appliedAt)?.getTime() ?? 0));
  }, []);

  const present = useMemo(() => APPLICATION_STATUSES.filter((s) => data?.some((a) => a.status === s)), [data]);
  const shown = (data || []).filter((a) => filter === 'ALL' || a.status === filter);

  return (
    <>
      <PageHeader photo="/images/applications-header.jpg" eyebrow="Pipeline" title="Applications" description="Track every role you’ve applied to, from first submission to offer." />

      {loading ? (
        <SkeletonList rows={4} />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : data.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No applications yet"
          description="When you apply to a job, it shows up here with its status so you always know where you stand."
          action={<Link to="/jobs"><Button variant="primary">Browse jobs</Button></Link>}
        />
      ) : (
        <>
          <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
            {['ALL', ...present].map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={filter === s}
                onClick={() => setFilter(s)}
                className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${filter === s ? 'border-white/40 bg-white/10 text-white' : 'border-line-3 text-fg-2 hover:text-fg'}`}
              >
                {s === 'ALL' ? `All ${data.length}` : `${titleCase(s)} ${data.filter((a) => a.status === s).length}`}
              </button>
            ))}
          </div>
          <div className="space-y-6 lg:space-y-8">
            {shown.map((app) => (
              <article key={app.id} className="surface p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <Link to={`/jobs/${app.jobId}`} className="text-lg font-medium text-fg hover:underline">{app.jobTitle ?? `Job #${app.jobId}`}</Link>
                    <p className="mt-1 text-sm text-fg-2">{app.companyName ?? 'Company'}</p>
                  </div>
                  <div className="text-right">
                    <ApplicationStatusBadge status={app.status} />
                    <p className="mt-2 text-xs text-fg-3">Applied {formatDate(app.appliedAt)}</p>
                  </div>
                </div>
                <div className="mt-6"><PipelineStepper status={app.status} /></div>
                <Snapshot app={app} />
                {app.notes && <p className="mt-5 border-l border-line-3 pl-3 text-sm leading-relaxed text-fg-2">{app.notes}</p>}
              </article>
            ))}
          </div>
        </>
      )}
    </>
  );
}

/* ------------------------------- Employer -------------------------------- */
const EMPLOYER_PIPELINE = ['APPLIED', 'SCREENING', 'INTERVIEW', 'OFFER', 'REJECTED'];


function ApplicantRow({ app, onStatus, onSchedule, onDelete, onScreen }) {
  const name = app.candidateName ?? `Candidate #${app.candidateId}`;
  return (
    <div className="border-b border-line px-6 py-5 last:border-b-0">
      <div className="grid gap-4 md:grid-cols-[1.4fr_1fr_auto_auto] md:items-center">
        <div className="flex min-w-0 items-center gap-3.5">
          <Avatar name={name} size={40} />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-fg">{name}</p>
            <p className="truncate text-xs text-fg-3">{app.candidateEmail ?? ''}</p>
          </div>
        </div>
        <div className="text-sm text-fg-2">
          <p className="truncate">{app.jobTitle}</p>
          <p className="text-xs text-fg-3">Applied {formatDate(app.appliedAt)}</p>
        </div>
        <button type="button" onClick={() => onStatus(app)} aria-label={`Change status for ${name}`} className="justify-self-start rounded-full transition-opacity hover:opacity-80"><ApplicationStatusBadge status={app.status} /></button>
        <div className="flex gap-2">
          <Button size="sm" variant="primary" onClick={() => onScreen(app)}>AI Screen</Button>
          <Button size="sm" onClick={() => onStatus(app)}>Update</Button>
          <Button size="sm" icon={CalendarPlus} onClick={() => onSchedule(app)}>Schedule</Button>
          <Button size="sm" variant="ghost" aria-label={`Delete application from ${name}`} onClick={() => onDelete(app)}><Trash2 size={15} /></Button>
        </div>
      </div>
      <Snapshot app={app} />
      {app.notes && <p className="mt-3 border-l border-line-3 pl-3 text-xs leading-relaxed text-fg-3">{app.notes}</p>}
    </div>
  );
}

function EmployerApplications() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const company = useMyCompany();
  const jobsState = useAsync(() => jobService.listForCompany(company.data.id), [company.data?.id], { enabled: Boolean(company.data) });
  const jobs = jobsState.data || [];
  const selected = params.get('job') || 'ALL';
  const [deleting, setDeleting] = useState(null);
  const [scheduling, setScheduling] = useState(null);
  const [editing, setEditing] = useState(null);
  const [screening, setScreening] = useState(null);

  const apps = useAsync(
    async () => {
      const ids = selected === 'ALL' ? jobs.map((j) => j.id) : [selected];
      const lists = await Promise.all(ids.map((id) => applicationService.byJob(id).catch((e) => { if (selected !== 'ALL') throw e; return []; })));
      return lists.flat().sort((a, b) => (parseApiDate(b.appliedAt)?.getTime() ?? 0) - (parseApiDate(a.appliedAt)?.getTime() ?? 0));
    },
    [selected, jobs.map((j) => j.id).join(',')],
    { enabled: jobs.length > 0 },
  );

  const remove = async () => {
    await applicationService.remove(deleting.id);
    apps.setData((list) => list.filter((a) => a.id !== deleting.id));
    toast.success('Application removed.');
  };

  const loadingTop = company.loading || jobsState.loading;
  const topError = company.error || jobsState.error;
  const counts = EMPLOYER_PIPELINE.map((st) => [st, (apps.data || []).filter((a) => a.status === st).length]);

  return (
    <>
      <PageHeader photo="/images/applications-header.jpg" eyebrow="Hiring" title="Applications" description="Review applicants, move them through your pipeline and schedule interviews." />

      {loadingTop ? (
        <SkeletonList rows={3} />
      ) : topError ? (
        <ErrorState error={topError} onRetry={() => { company.reload(); jobsState.reload(); }} />
      ) : !company.data ? (
        <EmptyState icon={FileText} title="Create your company first" description="Applicants appear once you’ve set up a company and posted a job." action={<Link to="/company"><Button variant="primary">Set up company</Button></Link>} />
      ) : jobs.length === 0 ? (
        <EmptyState icon={FileText} title="No jobs posted yet" description="Post a job and applicants will be listed here." action={<Link to="/manage-jobs"><Button variant="primary">Manage jobs</Button></Link>} />
      ) : (
        <>
          <div className="mb-6 max-w-md">
            <Select label="Job" value={selected} onChange={(e) => setParams(e.target.value === 'ALL' ? {} : { job: e.target.value })}>
              <option value="ALL">All jobs</option>
              {jobs.map((j) => <option key={j.id} value={j.id}>{j.title} — {j.location}</option>)}
            </Select>
          </div>
          {!apps.loading && !apps.error && (apps.data || []).length > 0 && (
            <div className="mb-8 flex flex-wrap gap-2" aria-label="Pipeline summary">
              {counts.map(([st, n]) => <span key={st} className="pill px-3 py-1 text-xs">{titleCase(st)} <span className="ml-1.5 text-fg">{n}</span></span>)}
            </div>
          )}

          {apps.loading ? (
            <SkeletonList rows={3} />
          ) : apps.error ? (
            <ErrorState error={apps.error} onRetry={apps.reload} />
          ) : (apps.data || []).length === 0 ? (
            <EmptyState icon={FileText} title="No applicants yet" description="When candidates apply, they’ll appear here and you can move them through screening, interview and offer." />
          ) : (
            <section className="surface overflow-hidden" aria-label="Applicants">
              {apps.data.map((app) => <ApplicantRow key={app.id} app={app} onStatus={setEditing} onSchedule={setScheduling} onDelete={setDeleting} onScreen={setScreening} />)}
            </section>
          )}
        </>
      )}

      <ScreenDrawer open={Boolean(screening)} onClose={() => setScreening(null)} application={screening} />
      <StatusModal open={Boolean(editing)} onClose={() => setEditing(null)} application={editing} onSaved={(u) => apps.setData((l) => l.map((a) => (a.id === u.id ? { ...a, ...u } : a)))} />
      <InterviewFormModal open={Boolean(scheduling)} onClose={() => setScheduling(null)} presetApplication={scheduling} />
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete this application?"
        description={deleting ? `${deleting.candidateName ?? 'This candidate'}’s application will be permanently removed. This can’t be undone.` : ''}
        confirmLabel="Delete application"
        onConfirm={remove}
      />
    </>
  );
}

export default function ApplicationsPage() {
  const { isEmployer } = useAuth();
  return isEmployer ? <EmployerApplications /> : <CandidateApplications />;
}
