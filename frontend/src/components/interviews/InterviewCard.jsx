import { Clock, Video } from 'lucide-react';
import { InterviewStatusBadge } from '../common/Badge';
import Button from '../common/Button';
import { parseApiDate, formatTime } from '../../utils/date';

export default function InterviewCard({ interview, employer = false, onEdit, onCancel, onDelete }) {
  const d = parseApiDate(interview.interviewDate);
  const inactive = interview.status === 'CANCELLED';
  return (
    <article className={`surface flex flex-col gap-6 p-6 sm:flex-row sm:items-center ${inactive ? 'opacity-60' : ''}`}>
      <div className="flex w-16 shrink-0 flex-col items-center rounded-md border border-line-2 bg-surface-3 py-2.5 text-center" aria-hidden="true">
        <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-fg-3">{d ? d.toLocaleDateString(undefined, { month: 'short' }) : '—'}</span>
        <span className="text-2xl font-semibold leading-tight text-fg">{d ? d.getDate() : '—'}</span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="truncate text-base font-medium text-fg">{interview.jobTitle || 'Interview'}</h3>
          <InterviewStatusBadge status={interview.status} />
        </div>
        <p className="mt-1 text-sm text-fg-2">
          {employer ? interview.candidateName : interview.companyName}
          {interview.round ? <span className="text-fg-3"> · {interview.round}</span> : null}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px] text-fg-3">
          <span className="flex items-center gap-1.5"><Clock size={13} />{d ? `${d.toLocaleDateString(undefined, { weekday: 'long' })}, ${formatTime(d)}` : '—'}</span>
          <span className="flex items-center gap-1.5"><Video size={13} />{interview.mode}</span>
        </div>
        {interview.feedback && <p className="mt-3 border-l border-line-3 pl-3 text-sm leading-relaxed text-fg-2">{interview.feedback}</p>}
      </div>

      {employer && (
        <div className="flex shrink-0 gap-2 sm:flex-col">
          <Button size="sm" onClick={() => onEdit(interview)}>Edit</Button>
          {interview.status === 'SCHEDULED' && <Button size="sm" variant="ghost" onClick={() => onCancel(interview)}>Cancel</Button>}
          <Button size="sm" variant="ghost" className="hover:text-red-300" onClick={() => onDelete(interview)}>Delete</Button>
        </div>
      )}
    </article>
  );
}
