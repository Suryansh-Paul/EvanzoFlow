import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Briefcase } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import SearchInput from '../components/common/SearchInput';
import Pagination from '../components/common/Pagination';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import { Skeleton } from '../components/common/Skeleton';
import JobCard from '../components/jobs/JobCard';
import { useAuth } from '../context/AuthContext';
import { useAsync } from '../hooks/useAsync';
import { useDebounce } from '../hooks/useDebounce';
import { jobService } from '../services/jobService';
import { PAGE_SIZE } from '../constants';

// Public browse view (works logged out and logged in).
export default function JobsPage() {
  const { isEmployer, isAuthenticated } = useAuth();
  const [params, setParams] = useSearchParams();
  const urlQuery = params.get('q') || '';
  const [query, setQuery] = useState(urlQuery);
  const debounced = useDebounce(query.trim());
  const [page, setPage] = useState(0);

  useEffect(() => { setQuery(urlQuery); }, [urlQuery]);
  useEffect(() => {
    if (debounced !== urlQuery) setParams(debounced ? { q: debounced } : {}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);
  useEffect(() => { setPage(0); }, [debounced]);

  const { data, loading, error, reload } = useAsync(
    () => (debounced ? jobService.search(debounced, page, PAGE_SIZE) : jobService.list(page, PAGE_SIZE)),
    [debounced, page],
  );
  const jobs = data?.content ?? [];

  return (
    <>
      <PageHeader
        photo={isAuthenticated ? '/images/jobs-header.jpg' : undefined}
        eyebrow="Opportunities"
        title={<>Open <span className="serif-accent">roles</span></>}
        description={isEmployer ? 'Browse what else is on the platform. Manage your own listings under Manage Jobs.' : 'Browse open roles and apply in a couple of clicks.'}
        actions={isEmployer ? <Link to="/manage-jobs"><Button variant="primary">Manage jobs</Button></Link> : null}
      />
      <SearchInput className="mb-8 w-full sm:max-w-sm" value={query} onChange={setQuery} placeholder="Search by title, skill or location" label="Search jobs" />

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:gap-8" role="status" aria-label="Loading jobs">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="surface p-6"><div className="flex gap-4"><Skeleton className="h-11 w-11" /><div className="flex-1 space-y-2"><Skeleton className="h-3 w-24" /><Skeleton className="h-5 w-2/3" /></div></div><Skeleton className="mt-5 h-3 w-3/4" /><Skeleton className="mt-4 h-5 w-1/2" /></div>)}
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={debounced ? 'No jobs match your search' : 'No jobs posted yet'}
          description={debounced ? 'Try a different keyword, or clear the search to see everything.' : 'New roles show up here as employers post them. Check back soon.'}
          action={debounced ? <Button onClick={() => setQuery('')}>Clear search</Button> : null}
        />
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:gap-8">{jobs.map((job) => <JobCard key={job.id} job={job} compact />)}</div>
          <Pagination page={page} totalPages={data.totalPages} onChange={(p) => { setPage(p); window.scrollTo({ top: 0 }); }} />
        </>
      )}
    </>
  );
}
