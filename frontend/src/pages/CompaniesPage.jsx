import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/common/PageHeader';
import SearchInput from '../components/common/SearchInput';
import Pagination from '../components/common/Pagination';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import Button from '../components/common/Button';
import { Skeleton } from '../components/common/Skeleton';
import CompanyCard from '../components/companies/CompanyCard';
import { useAsync } from '../hooks/useAsync';
import { useDebounce } from '../hooks/useDebounce';
import { companyService } from '../services/companyService';
import { PAGE_SIZE } from '../constants';

export default function CompaniesPage() {
  const { isAuthenticated } = useAuth();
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
    () => (debounced ? companyService.search(debounced, page, PAGE_SIZE) : companyService.list(page, PAGE_SIZE)),
    [debounced, page],
  );

  return (
    <>
      <PageHeader photo={isAuthenticated ? '/images/companies-header.jpg' : undefined} eyebrow="Directory" title="Companies" description="Explore the organisations hiring on EVANZOFLOW." />
      <SearchInput className="mb-8 w-full sm:max-w-sm" value={query} onChange={setQuery} placeholder="Search by name, industry or location" label="Search companies" />

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8" role="status" aria-label="Loading">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="surface p-6"><Skeleton className="h-11 w-11" /><Skeleton className="mt-5 h-5 w-2/3" /><Skeleton className="mt-3 h-3 w-1/2" /></div>)}
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : data.content.length === 0 ? (
        <EmptyState
          icon={Building2}
          title={debounced ? 'No companies match your search' : 'No companies yet'}
          description={debounced ? 'Try another name, industry or city.' : 'Companies appear here once employers create them.'}
          action={debounced ? <Button onClick={() => setQuery('')}>Clear search</Button> : null}
        />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">{data.content.map((c) => <CompanyCard key={c.id} company={c} />)}</div>
          <Pagination page={page} totalPages={data.totalPages} onChange={(p) => { setPage(p); window.scrollTo({ top: 0 }); }} />
        </>
      )}
    </>
  );
}
