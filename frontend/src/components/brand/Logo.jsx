import { useId } from 'react';

// ECF monogram: three bars on a shared stem (E / F / C-open) with one restrained graphite stroke.
export function LogoMark({ size = 28, className = '' }) {
  const gid = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#71717A" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="31" height="31" rx="7" fill="#0A0A0A" stroke="rgba(255,255,255,0.14)" />
      <path d="M8 9v14M8 9h13M8 16h9M8 23h13" stroke="#fff" strokeWidth="2.4" strokeLinecap="square" />
      <path d="M21 16h3.2" stroke={`url(#${gid})`} strokeWidth="2.4" strokeLinecap="square" />
    </svg>
  );
}

export default function Logo({ compact = false, size = 28, wordmarkClass = 'text-[13px]', className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={size} />
      {compact ? (
        <span className="sr-only">EVANZOFLOW</span>
      ) : (
        <span className={`${wordmarkClass} font-semibold tracking-[0.18em] text-fg`}>EVANZOFLOW</span>
      )}
    </span>
  );
}
