import { Link } from 'react-router-dom';
import { Globe, MapPin, Users } from 'lucide-react';
import CompanyLogo, { VerifiedBadge } from './CompanyLogo';
import { hostname } from '../../utils/format';

export default function CompanyCard({ company }) {
  return (
    <Link to={`/companies/${company.id}`} className="surface-interactive group flex flex-col p-5 hover:-translate-y-0.5">
      <CompanyLogo name={company.name} url={company.logoUrl} size={44} />
      <h3 className="mt-4 flex items-center gap-1.5 truncate text-base font-medium text-fg">
        <span className="truncate">{company.name}</span>{company.verified && <VerifiedBadge />}
      </h3>
      {company.industry && <p className="mt-1 text-sm text-fg-2">{company.industry}</p>}
      <div className="mt-4 flex flex-col gap-1.5 text-[13px] text-fg-3">
        {company.location && <span className="flex items-center gap-2"><MapPin size={13} />{company.location}</span>}
        {company.companySize && <span className="flex items-center gap-2"><Users size={13} />{company.companySize}</span>}
        {(company.website || company.domain) && <span className="flex items-center gap-2"><Globe size={13} />{hostname(company.website || company.domain)}</span>}
      </div>
    </Link>
  );
}
