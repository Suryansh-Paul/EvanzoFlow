import { useState } from 'react';

// Editorial image frame: rounded, bordered, with layered dark vignettes so photos melt into #050505.
// Falls back to a dark gradient if the image is missing.
export default function ImageFrame({ src, alt = '', className = '', aspect = 'aspect-[4/3]', children }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`relative isolate overflow-hidden rounded-2xl border border-white/10 bg-[#0A0A0A] ${aspect} ${className}`}>
      {!failed ? (
        <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className="absolute inset-0 h-full w-full object-cover opacity-90" />
      ) : (
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(120%_90%_at_30%_10%,#232323_0%,#0E0E0E_45%,#050505_100%)]" />
      )}
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/45 to-transparent" />
      <div aria-hidden="true" className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, transparent 52%, rgba(5,5,5,0.85) 100%)' }} />
      <div aria-hidden="true" className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/[0.06]" />
      {children && <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">{children}</div>}
    </div>
  );
}
