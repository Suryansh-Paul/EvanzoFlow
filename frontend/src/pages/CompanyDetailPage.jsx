import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Globe, MapPin, Tag, Users } from 'lucide-react';
import ErrorState from '../components/common/ErrorState';
import { Skeleton } from '../components/common/Skeleton';
import Button from '../components/common/Button';
import CompanyLogo, { VerifiedBadge } from '../components/companies/CompanyLogo';
import JobCard from '../components/jobs/JobCard';
import { useAuth } from '../context/AuthContext';
import { useAsync } from '../hooks/useAsync';
import { companyService } from '../services/companyService';
import { jobService } from '../services/jobService';
import { ensureUrl, hostname } from '../utils/format';

function Fact({ icon: Icon, label, children }) {
  return <div><p className="eyebrow mb-2 flex items-center gap-2"><Icon size={12} />{label}</p><div className="text-[15px] text-fg">{children || <span className="text-fg-3">—</span>}</div></div>;
}

export default function CompanyDetailPage() {
  const { id } = useParams();
  const { isEmployer, profile } = useAuth();
  const { data: company, loading, error, reload } = useAsync(() => companyService.get(id), [id]);
  const roles = useAsync(() => jobService.listForCompany(Number(id), { maxPages: 5, size: 50 }), [id]);

  const back = <Link to="/companies" className="mb-8 inline-flex items-center gap-2 text-sm text-fg-3 transition-colors hover:text-fg"><ArrowLeft size={15} />All companies</Link>;
  if (loading) return <>{back}<Skeleton className="h-14 w-14" /><Skeleton className="mt-6 h-9 w-72" /><Skeleton className="mt-8 h-40 w-full" /></>;
  if (error) return <>{back}<ErrorState error={error} onRetry={reload} message={error.response?.status === 404 ? 'This company could not be found.' : undefined} /></>;

  const mine = isEmployer && company.ownerId === profile?.id;
  const site = company.website || company.domain;

  return (
    <>
      {back}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-5">
          <CompanyLogo name={company.name} url={company.logoUrl} size={64} />
          <div>
            <h1 className="display-sans flex items-center gap-2.5 text-[32px] text-fg sm:text-[42px]">{company.name}{company.verified && <VerifiedBadge className="mt-1" />}</h1>
            {company.industry && <p className="mt-1 text-[15px] text-fg-2">{company.industry}</p>}
          </div>
        </div>
        {mine && <Link to="/company"><Button>Manage company</Button></Link>}
      </div>

      {company.description && <p className="mt-10 max-w-2xl whitespace-pre-wrap text-[15.5px] leading-8 text-fg-2">{company.description}</p>}

      <section className="surface mt-10 grid gap-8 p-8 sm:grid-cols-2 lg:grid-cols-4">
        <Fact icon={Tag} label="Industry">{company.industry}</Fact>
        <Fact icon={MapPin} label="Location">{company.location}</Fact>
        <Fact icon={Users} label="Company size">{company.companySize}</Fact>
        <Fact icon={Globe} label="Website">{site && <a href={ensureUrl(site)} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1.5 hover:underline">{hostname(site)}<ExternalLink size={13} /></a>}</Fact>
      </section>

      <h2 className="eyebrow mb-6 mt-16">Open roles</h2>
      {roles.loading ? <Skeleton className="h-32 w-full" /> : roles.error ? <ErrorState error={roles.error} onRetry={roles.reload} /> : (roles.data || []).length === 0 ? (
        <p className="rounded-lg border border-dashed border-line-3 px-6 py-10 text-center text-sm text-fg-3">No open roles right now.</p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">{roles.data.map((j) => <JobCard key={j.id} job={j} />)}</div>
      )}
    </>
  );
}
