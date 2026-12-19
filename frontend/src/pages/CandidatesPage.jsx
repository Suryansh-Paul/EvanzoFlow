import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Users } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import SearchInput from '../components/common/SearchInput';
import Pagination from '../components/common/Pagination';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import Avatar from '../components/common/Avatar';
import Button from '../components/common/Button';
import { SkeletonList } from '../components/common/Skeleton';
import { useAsync } from '../hooks/useAsync';
import { useDebounce } from '../hooks/useDebounce';
import { candidateService } from '../services/candidateService';
import { formatDate } from '../utils/date';
import { splitSkills } from '../utils/format';
import { PAGE_SIZE } from '../constants';

// GET /api/candidates returns Page<UserResponse>; optional profile fields are rendered when present.
export default function CandidatesPage() {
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
    () => (debounced ? candidateService.search(debounced, page, PAGE_SIZE) : candidateService.list(page, PAGE_SIZE)),
    [debounced, page],
  );

  return (
    <>
      <PageHeader eyebrow="Talent" title="Candidates" description="Search people on the platform by name, headline, location or bio." />
      <SearchInput className="mb-8 w-full sm:max-w-sm" value={query} onChange={setQuery} placeholder="Search candidates" label="Search candidates" />

      {loading ? (
        <SkeletonList rows={5} />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : data.content.length === 0 ? (
        <EmptyState icon={Users} title={debounced ? 'No candidates match your search' : 'No candidates yet'} description={debounced ? 'Try a different keyword.' : 'Candidates will appear here as they join.'} action={debounced ? <Button onClick={() => setQuery('')}>Clear search</Button> : null} />
      ) : (
        <>
          <section className="surface overflow-hidden" aria-label="Candidates">
            {data.content.map((c) => {
              const skills = splitSkills(c.skills).slice(0, 4);
              const sub = [c.headline, c.location, c.collegeName].filter(Boolean).join(' · ');
              return (
                <div key={c.id ?? c.email} className="flex items-center gap-4 border-b border-line px-6 py-4 last:border-b-0">
                  <Avatar name={c.name} src={c.profileImageUrl} size={40} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-fg">{c.name}</p>
                    <p className="truncate text-xs text-fg-3">{sub || c.email}</p>
                    {skills.length > 0 && <ul className="mt-2 flex flex-wrap gap-1.5">{skills.map((s) => <li key={s} className="pill">{s}</li>)}</ul>}
                  </div>
                  <div className="hidden shrink-0 text-right sm:block">
                    {c.email && <a href={`mailto:${c.email}`} className="text-xs text-fg-2 hover:text-white hover:underline">{c.email}</a>}
                    {c.createdAt && <p className="mt-1 text-xs text-fg-3">Joined {formatDate(c.createdAt)}</p>}
                  </div>
                </div>
              );
            })}
          </section>
          <Pagination page={page} totalPages={data.totalPages} onChange={(p) => { setPage(p); window.scrollTo({ top: 0 }); }} />
        </>
      )}
    </>
  );
}
