import { useEffect, useState } from 'react';
import { BadgeCheck } from 'lucide-react';
import { initials } from '../../utils/format';

export default function CompanyLogo({ name, url, size = 44, className = '' }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [url]);
  const style = { width: size, height: size, fontSize: Math.max(11, size * 0.34) };
  if (url && !failed) {
    return <img src={url} alt={`${name || 'Company'} logo`} style={style} onError={() => setFailed(true)} className={`shrink-0 rounded-lg border border-line-3 bg-surface-4 object-contain p-1 ${className}`} />;
  }
  return (
    <span style={style} aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-lg border border-line-3 bg-surface-4 font-semibold text-fg-2 ${className}`}>
      {initials(name)}
    </span>
  );
}

export function VerifiedBadge({ className = '' }) {
  return <BadgeCheck size={14} className={`shrink-0 text-white ${className}`} aria-label="Verified company" role="img" />;
}
