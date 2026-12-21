import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import { ApplicationStatusBadge } from '../components/common/Badge';
import { Skeleton } from '../components/common/Skeleton';
import ProfileCompletion from '../components/profile/ProfileCompletion';
import { useAuth } from '../context/AuthContext';
import { useAsync } from '../hooks/useAsync';
import { dashboardService } from '../services/dashboardService';
import { applicationService } from '../services/applicationService';
import { interviewService } from '../services/interviewService';
import { formatDate, formatTime, parseApiDate } from '../utils/date';
import { humanize } from '../utils/format';
import { profileCompletion } from '../utils/profile';

// Role-specific KPI keys. Each role only ever sees its own metrics; unknown numeric fields are shown only if they
// don't belong to the other role.
const CANDIDATE_KPIS = { applicationsSubmitted: 'Applications submitted', interviewsScheduled: 'Interviews scheduled', activeOffers: 'Active offers' };
const EMPLOYER_KPIS = { totalJobsPosted: 'Jobs posted', totalApplicants: 'Total applicants', upcomingInterviews: 'Upcoming interviews' };
const LINKS = { applicationsSubmitted: '/applications', interviewsScheduled: '/interviews', activeOffers: '/applications', totalJobsPosted: '/manage-jobs', totalApplicants: '/applications', upcomingInterviews: '/interviews' };

function kpis(data, employer) {
  if (!data || typeof data !== 'object') return [];
  const own = employer ? EMPLOYER_KPIS : CANDIDATE_KPIS;
  const other = employer ? CANDIDATE_KPIS : EMPLOYER_KPIS;
  const entries = Object.entries(data).filter(([, v]) => typeof v === 'number' && Number.isFinite(v));
  const known = Object.keys(own).map((k) => entries.find(([key]) => key === k)).filter(Boolean);
  const rest = known.length ? [] : entries.filter(([k]) => !(k in other) && !(k in own));
  return [...known, ...rest].slice(0, 4).map(([k, v]) => ({ key: k, label: own[k] ?? humanize(k), to: LINKS[k], value: v }));
}

function Stat({ label, value, to }) {
  const body = (
    <>
      <p className="eyebrow">{label}</p>
      <p className="display-sans mt-3 text-[28px] font-medium tabular-nums leading-none text-fg">{value}</p>
    </>
  );
  const cls = 'min-w-[170px] flex-1 px-5 py-4';
  return to ? <Link to={to} className={`surface-interactive block ${cls}`}>{body}</Link> : <div className={`surface block ${cls}`}>{body}</div>;
}

function Panel({ title, to, linkLabel, children }) {
  return (
    <section className="surface p-8">
      <div className="mb-7 flex items-center justify-between">
        <h2 className="text-[15px] font-medium text-fg">{title}</h2>
        {to && <Link to={to} className="inline-flex items-center gap-1 text-xs text-fg-3 hover:text-white">{linkLabel}<ArrowRight size={12} /></Link>}
      </div>
      {children}
    </section>
  );
}

function UpcomingInterviews({ items, employer }) {
  if (!items.length) return <p className="py-4 text-sm text-fg-3">No upcoming interviews.</p>;
  return (
    <ul className="divide-y divide-line">
      {items.map((i) => {
        const d = parseApiDate(i.interviewDate);
        return (
          <li key={i.id} className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0">
            <div className="w-11 shrink-0 text-center" aria-hidden="true">
              <p className="text-[10px] uppercase tracking-wider text-fg-3">{d?.toLocaleDateString(undefined, { month: 'short' })}</p>
              <p className="text-lg font-semibold leading-tight text-fg">{d?.getDate()}</p>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-fg">{i.jobTitle}</p>
              <p className="truncate text-xs text-fg-3">{employer ? i.candidateName : i.companyName} · {formatTime(d)} · {i.mode}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

const formatFirstName = (name) => {
  const raw = (name || '').trim().split(/\s+/)[0] || '';
  return raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : '';
};

export default function DashboardPage() {
  const { profile, isEmployer, reloadProfile } = useAuth();
  const stats = useAsync(() => dashboardService.stats(), [isEmployer]);
  const side = useAsync(async () => {
    const [interviews, apps] = await Promise.all([
      isEmployer ? interviewService.forEmployer() : interviewService.forCandidate(),
      isEmployer ? Promise.resolve([]) : applicationService.mine(),
    ]);
    const upcoming = interviews
      .filter((i) => i.status === 'SCHEDULED' && (parseApiDate(i.interviewDate)?.getTime() ?? 0) >= Date.now() - 3600000)
      .sort((a, b) => parseApiDate(a.interviewDate) - parseApiDate(b.interviewDate))
      .slice(0, 4);
    const recent = [...apps].sort((a, b) => (parseApiDate(b.appliedAt)?.getTime() ?? 0) - (parseApiDate(a.appliedAt)?.getTime() ?? 0)).slice(0, 5);
    return { upcoming, recent };
  }, [isEmployer]);

  // Reuse the profile if fetched within the last 30s (e.g., right after login/onboarding)
  useEffect(() => {
    reloadProfile({ maxAgeMs: 30_000 }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cards = kpis(stats.data, isEmployer);
  const first = formatFirstName(profile?.name);
  const incomplete = profileCompletion(profile).percent < 100;

  return (
    <>
      <PageHeader
        photo="/images/dashboard-header.jpg"
        eyebrow={isEmployer ? 'Employer workspace' : 'Your career'}
        title={<><span className="display-sans">Your desk is ready{first ? ',' : '.'}</span>{first && <> <span className="serif-accent">{first}.</span></>}</>}
        description={
          isEmployer
            ? 'Your open roles, active pipeline, and candidates — in one place.'
            : 'Your applications, interviews, and next roles — in one place.'
        }
      />

      {stats.loading ? <div className="flex gap-4" role="status" aria-label="Loading">{[0, 1, 2].map((i) => <div key={i} className="surface min-w-[170px] flex-1 px-5 py-4"><Skeleton className="h-3 w-24" /><Skeleton className="mt-4 h-7 w-12" /></div>)}</div> : stats.error ? <ErrorState error={stats.error} onRetry={stats.reload} /> : cards.length === 0 ? (
        <p className="surface px-7 py-6 text-sm text-fg-3">No activity to show yet.</p>
      ) : (
        <div className="flex flex-wrap gap-4">{cards.map((c) => <Stat key={c.key} label={c.label} value={c.value} to={c.to} />)}</div>
      )}

      <div className="mt-16 grid gap-10 lg:grid-cols-[1fr_340px]">
        <div className="space-y-10">
          {side.loading ? <Skeleton className="h-64 w-full" /> : side.error ? <ErrorState error={side.error} onRetry={side.reload} /> : (
            <>
              <Panel title="Upcoming interviews" to="/interviews" linkLabel="View all"><UpcomingInterviews items={side.data.upcoming} employer={isEmployer} /></Panel>
              {!isEmployer && (
                <Panel title="Recent applications" to="/applications" linkLabel="View all">
                  {side.data.recent.length === 0 ? (
                    <EmptyState title="No applications yet" description="Find a role you like and apply." action={<Link to="/jobs"><Button variant="primary">Browse jobs</Button></Link>} className="border-0 py-8" />
                  ) : (
                    <ul className="divide-y divide-line">
                      {side.data.recent.map((a) => (
                        <li key={a.id} className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
                          <div className="min-w-0">
                            <Link to={`/jobs/${a.jobId}`} className="block truncate text-sm text-fg hover:underline">{a.jobTitle ?? `Job #${a.jobId}`}</Link>
                            <p className="truncate text-xs text-fg-3">{a.companyName ?? ''} · {formatDate(a.appliedAt)}</p>
                          </div>
                          <ApplicationStatusBadge status={a.status} />
                        </li>
                      ))}
                    </ul>
                  )}
                </Panel>
              )}
            </>
          )}
        </div>

        <aside className="space-y-10">
          <div>
            <ProfileCompletion profile={profile} showChecklist={incomplete} />
            {incomplete && <Link to="/profile/edit" className="mt-3 inline-flex items-center gap-1 text-sm text-white underline-offset-4 hover:underline">Complete your profile<ArrowRight size={13} /></Link>}
          </div>
          <Panel title="Quick actions">
            <div className="flex flex-col gap-2">
              {isEmployer ? (
                <>
                  <Link to="/manage-jobs"><Button className="w-full justify-start">Post or manage jobs</Button></Link>
                  <Link to="/applications"><Button className="w-full justify-start">Review applications</Button></Link>
                  <Link to="/candidates"><Button className="w-full justify-start">Search candidates</Button></Link>
                </>
              ) : (
                <>
                  <Link to="/jobs"><Button className="w-full justify-start">Browse jobs</Button></Link>
                  <Link to="/resumes"><Button className="w-full justify-start">Manage resumes</Button></Link>
                  <Link to="/profile/edit"><Button className="w-full justify-start">Edit profile</Button></Link>
                </>
              )}
            </div>
          </Panel>
        </aside>
      </div>
    </>
  );
}
