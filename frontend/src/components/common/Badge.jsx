import { titleCase } from '../../utils/format';

const tones = {
  neutral: 'text-fg-2 border-line-3 bg-white/[0.03]',
  blue: 'text-white border-white/25 bg-white/10',
  indigo: 'text-zinc-200 border-white/15 bg-white/[0.06]',
  green: 'text-emerald-300 border-emerald-400/20 bg-emerald-400/10',
  red: 'text-red-300 border-red-400/20 bg-red-400/10',
  muted: 'text-fg-3 border-line-2 bg-white/[0.02]',
};

export default function Badge({ tone = 'neutral', children, className = '' }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium leading-5 ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}

// Restrained semantic colours for backend enum values.
const APP_TONE = { APPLIED: 'neutral', SCREENING: 'indigo', INTERVIEW: 'blue', OFFER: 'green', REJECTED: 'red', WITHDRAWN: 'muted' };
const INT_TONE = { SCHEDULED: 'blue', COMPLETED: 'green', CANCELLED: 'muted' };

export function ApplicationStatusBadge({ status }) {
  return <Badge tone={APP_TONE[status] || 'neutral'}>{titleCase(status)}</Badge>;
}
export function InterviewStatusBadge({ status }) {
  return <Badge tone={INT_TONE[status] || 'neutral'}>{titleCase(status)}</Badge>;
}
