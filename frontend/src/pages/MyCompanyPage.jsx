import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { Skeleton } from '../components/common/Skeleton';
import CompanyFormModal from '../components/companies/CompanyFormModal';
import { useAsync } from '../hooks/useAsync';
import { useToast } from '../context/ToastContext';
import { companyService } from '../services/companyService';
import CompanyLogo, { VerifiedBadge } from '../components/companies/CompanyLogo';
import { useAuth } from '../context/AuthContext';
import { ensureUrl, hostname } from '../utils/format';

export default function MyCompanyPage() {
  const toast = useToast();
  const { profile } = useAuth();
  const { data: company, loading, error, reload, setData } = useAsync(() => companyService.mine(profile.id), [profile.id]);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const remove = async () => {
    await companyService.remove(company.id);
    setData(null);
    toast.success('Company deleted.');
  };

  return (
    <>
      <PageHeader
        eyebrow="Employer"
        title="My company"
        description="The organisation your jobs are listed under."
        actions={company ? <><Button icon={Pencil} onClick={() => setFormOpen(true)}>Edit</Button><Button variant="danger" icon={Trash2} onClick={() => setDeleteOpen(true)}>Delete</Button></> : null}
      />

      {loading ? (
        <Skeleton className="h-56 w-full" />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : !company ? (
        <EmptyState
          icon={Building2}
          title="You haven’t created a company yet"
          description="Create your company to post jobs, receive applications and schedule interviews. Each employer account has one company."
          action={<Button variant="primary" icon={Plus} onClick={() => setFormOpen(true)}>Create company</Button>}
        />
      ) : (
        <>
          <section className="surface p-8">
            <div className="flex items-center gap-5">
              <CompanyLogo name={company.name} url={company.logoUrl} size={64} />
              <div>
                <h2 className="display-sans flex items-center gap-2 text-[30px] text-fg">{company.name}{company.verified && <VerifiedBadge />}</h2>
                <p className="mt-1 text-fg-2">{company.industry}</p>
              </div>
            </div>
            <dl className="mt-8 grid gap-6 border-t border-line pt-8 sm:grid-cols-2">
              <div><dt className="eyebrow mb-2">Location</dt><dd className="text-[15px] text-fg">{company.location || '—'}</dd></div>
              <div><dt className="eyebrow mb-2">Company size</dt><dd className="text-[15px] text-fg">{company.companySize || '—'}</dd></div>
              {company.description && <div className="sm:col-span-2"><dt className="eyebrow mb-2">About</dt><dd className="whitespace-pre-wrap text-[15px] leading-7 text-fg-2">{company.description}</dd></div>}
              <div>
                <dt className="eyebrow mb-2">Website</dt>
                <dd>{(company.website || company.domain) ? <a href={ensureUrl(company.website || company.domain)} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1.5 text-[15px] text-white hover:underline">{hostname(company.website || company.domain)}<ExternalLink size={13} /></a> : '—'}</dd>
              </div>
            </dl>
          </section>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/manage-jobs"><Button variant="primary">Manage jobs</Button></Link>
            <Link to="/applications"><Button>View applicants</Button></Link>
          </div>
        </>
      )}

      <CompanyFormModal open={formOpen} onClose={() => setFormOpen(false)} company={company} onSaved={(saved) => setData(saved)} />
      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete your company?"
        description="Your company and the jobs listed under it will be removed. If applications already exist, the server may refuse. This can’t be undone."
        confirmLabel="Delete company"
        onConfirm={remove}
      />
    </>
  );
}
