import { useMemo, useState } from 'react';
import { CalendarClock, Plus } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { SkeletonList } from '../components/common/Skeleton';
import InterviewCard from '../components/interviews/InterviewCard';
import InterviewFormModal from '../components/interviews/InterviewFormModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useAsync } from '../hooks/useAsync';
import { useMyCompany } from '../hooks/useMyCompany';
import { useEmployerApplications } from '../hooks/useEmployerApplications';
import { interviewService } from '../services/interviewService';
import { parseApiDate, toInputValue, toLocalDateTime } from '../utils/date';

export default function InterviewsPage() {
  const { isEmployer } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState('upcoming');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [cancelling, setCancelling] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const company = useMyCompany();
  const apps = useEmployerApplications(company.data, isEmployer);
  const { data, loading, error, reload } = useAsync(() => (isEmployer ? interviewService.forEmployer() : interviewService.forCandidate()), [isEmployer]);

  const { upcoming, past } = useMemo(() => {
    const list = data || [];
    const now = Date.now();
    const isUpcoming = (i) => i.status === 'SCHEDULED' && (parseApiDate(i.interviewDate)?.getTime() ?? 0) >= now - 60 * 60 * 1000;
    const time = (i) => parseApiDate(i.interviewDate)?.getTime() ?? 0;
    return {
      upcoming: list.filter(isUpcoming).sort((a, b) => time(a) - time(b)),
      past: list.filter((i) => !isUpcoming(i)).sort((a, b) => time(b) - time(a)),
    };
  }, [data]);

  const shown = tab === 'upcoming' ? upcoming : past;
  const openCreate = () => { setEditing(null); setFormOpen(true); };
  const openEdit = (i) => { setEditing(i); setFormOpen(true); };

  const cancelInterview = async () => {
    await interviewService.update(cancelling.id, { ...cancelling, interviewDate: toLocalDateTime(toInputValue(cancelling.interviewDate)), status: 'CANCELLED' });
    toast.success('Interview cancelled.');
    reload({ silent: true });
  };
  const deleteInterview = async () => {
    await interviewService.remove(deleting.id);
    toast.success('Interview deleted.');
    reload({ silent: true });
  };

  const tabBtn = (key, label, count) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === key}
      onClick={() => setTab(key)}
      className={`rounded-md px-4 py-1.5 text-sm transition-colors ${tab === key ? 'bg-white/[0.07] text-fg' : 'text-fg-3 hover:text-fg'}`}
    >
      {label} <span className="ml-1 text-fg-3">{count}</span>
    </button>
  );

  const canSchedule = isEmployer && company.data;

  return (
    <>
      <PageHeader
        eyebrow="Schedule"
        title="Interviews"
        description={isEmployer ? 'Everything scheduled across your open roles.' : 'Your upcoming conversations and the ones behind you.'}
        actions={canSchedule ? <Button variant="primary" icon={Plus} onClick={openCreate}>Schedule interview</Button> : null}
      />

      <div role="tablist" className="mb-8 inline-flex rounded-lg border border-line-2 bg-surface p-1">
        {tabBtn('upcoming', 'Upcoming', upcoming.length)}
        {tabBtn('past', 'Past & closed', past.length)}
      </div>

      {loading ? (
        <SkeletonList rows={3} />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : shown.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title={tab === 'upcoming' ? 'No upcoming interviews' : 'Nothing here yet'}
          description={
            tab === 'upcoming'
              ? isEmployer
                ? company.data ? 'Schedule an interview from an applicant to see it here.' : 'Create your company and post a job to start interviewing.'
                : 'When an employer schedules an interview for one of your applications, it will appear here.'
              : 'Completed and cancelled interviews will be listed here.'
          }
          action={tab === 'upcoming' && canSchedule ? <Button variant="primary" icon={Plus} onClick={openCreate}>Schedule interview</Button> : null}
        />
      ) : (
        <div className="space-y-5">
          {shown.map((i) => (
            <InterviewCard key={i.id} interview={i} employer={isEmployer} onEdit={openEdit} onCancel={setCancelling} onDelete={setDeleting} />
          ))}
        </div>
      )}

      {isEmployer && (
        <>
          <InterviewFormModal
            open={formOpen}
            onClose={() => setFormOpen(false)}
            interview={editing}
            applications={apps.data || []}
            onSaved={() => reload({ silent: true })}
          />
          <ConfirmDialog
            open={Boolean(cancelling)}
            onClose={() => setCancelling(null)}
            title="Cancel this interview?"
            description={cancelling ? `The interview with ${cancelling.candidateName} will be marked as cancelled and the candidate will see the new status. You can still reschedule by editing it.` : ''}
            confirmLabel="Cancel interview"
            onConfirm={cancelInterview}
          />
          <ConfirmDialog
            open={Boolean(deleting)}
            onClose={() => setDeleting(null)}
            title="Delete this interview?"
            description="It will be removed permanently for you and the candidate. This can’t be undone."
            confirmLabel="Delete interview"
            onConfirm={deleteInterview}
          />
        </>
      )}
    </>
  );
}
