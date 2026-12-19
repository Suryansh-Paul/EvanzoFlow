import { useEffect, useState } from 'react';
import { initials } from '../../utils/format';
import { formatMediaUrl } from '../../utils/media';

export default function Avatar({ name, src, size = 36, className = '' }) {
  const [failed, setFailed] = useState(false);
  const url = formatMediaUrl(src, 'profile-photos');
  useEffect(() => setFailed(false), [url]);
  const style = { width: size, height: size, fontSize: Math.max(11, size * 0.36) };
  if (url && !failed) {
    return <img src={url} alt={name ? `${name}'s profile` : 'Profile'} onError={() => setFailed(true)} style={style} className={`shrink-0 rounded-full border border-line-3 object-cover ${className}`} />;
  }
  return (
    <span style={style} aria-label={name} className={`flex shrink-0 items-center justify-center rounded-full border border-line-3 bg-surface-5 font-medium text-fg-2 ${className}`}>
      {initials(name)}
    </span>
  );
}
