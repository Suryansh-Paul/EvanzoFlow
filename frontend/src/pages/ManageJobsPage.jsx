import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ListChecks, Pencil, Plus, Trash2, Users } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { SkeletonList } from '../components/common/Skeleton';
import JobFormModal from '../components/jobs/JobFormModal';
import { useAsync } from '../hooks/useAsync';
import { useMyCompany } from '../hooks/useMyCompany';
import { useToast } from '../context/ToastContext';
import { jobService } from '../services/jobService';
import { formatDate } from '../utils/date';
import { formatSalary, jobTypeLabel, workModeLabel } from '../utils/format';

export default function ManageJobsPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const company = useMyCompany();
  const jobs = useAsync(() => jobService.listForCompany(company.data.id), [company.data?.id], { enabled: Boolean(company.data) });
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const open = (job = null) => { setEditing(job); setFormOpen(true); };
  const remove = async () => {
    await jobService.remove(deleting.id);
    jobs.setData((l) => l.filter((j) => j.id !== deleting.id));
    toast.success('Job deleted.');
  };

  const loading = company.loading || jobs.loading;
  const error = company.error || jobs.error;
  const list = (jobs.data || []).slice().sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

  return (
    <>
      <PageHeader eyebrow="Hiring" title={<>Manage <span className="serif-accent">jobs</span></>} description="Post roles, edit listings and jump to each role’s applicants." actions={company.data ? <Button variant="primary" icon={Plus} onClick={() => open()}>Post a job</Button> : null} />

      {loading ? <SkeletonList rows={4} /> : error ? (
        <ErrorState error={error} onRetry={() => { company.reload(); jobs.reload(); }} />
      ) : !company.data ? (
        <EmptyState icon={ListChecks} title="Create your company first" description="Jobs are listed under your company. Set it up once, then post as many roles as you like." action={<Link to="/company"><Button variant="primary">Set up company</Button></Link>} />
      ) : list.length === 0 ? (
        <EmptyState icon={ListChecks} title="You haven’t posted any jobs yet" description="Post your first role and candidates can start applying right away." action={<Button variant="primary" icon={Plus} onClick={() => open()}>Post a job</Button>} />
      ) : (
        <section className="surface overflow-hidden" aria-label="Your jobs">
          {list.map((j) => (
            <div key={j.id} className="flex flex-wrap items-center gap-4 border-b border-line px-6 py-5 last:border-b-0">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link to={`/jobs/${j.id}`} className="truncate text-[15px] font-medium text-fg hover:underline">{j.title}</Link>
                  <Badge tone={j.active === false ? 'muted' : 'green'}>{j.active === false ? 'Inactive' : 'Active'}</Badge>
                </div>
                <p className="mt-1 text-xs text-fg-3">{[j.location, jobTypeLabel(j.jobType), workModeLabel(j.workMode), formatSalary(j.minSalary, j.maxSalary)].filter(Boolean).join(' · ')}{j.applicationDeadline ? ` · Apply by ${formatDate(j.applicationDeadline)}` : ''}</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" icon={Users} onClick={() => navigate(`/applications?job=${j.id}`)}>Applicants</Button>
                <Button size="sm" variant="ghost" aria-label={`Edit ${j.title}`} onClick={() => open(j)}><Pencil size={15} /></Button>
                <Button size="sm" variant="ghost" aria-label={`Delete ${j.title}`} onClick={() => setDeleting(j)}><Trash2 size={15} /></Button>
              </div>
            </div>
          ))}
        </section>
      )}

      <JobFormModal open={formOpen} onClose={() => setFormOpen(false)} job={editing} onSaved={() => jobs.reload({ silent: true })} />
      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} title="Delete this job?" description="The listing will be removed. If candidates have already applied, the server may refuse. This can’t be undone." confirmLabel="Delete job" onConfirm={remove} />
    </>
  );
}
