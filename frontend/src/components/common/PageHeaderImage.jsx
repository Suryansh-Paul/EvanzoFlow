import { useState } from 'react';

// Editorial top-right photo: monochrome, melting into the page on its left and bottom edges.
export default function PageHeaderImage({ src }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return null;
  return (
    <div aria-hidden="true" className="relative hidden h-[150px] w-[280px] shrink-0 overflow-hidden rounded-xl md:block md:h-[165px] md:w-[320px]">
      <img src={src} alt="" onError={() => setFailed(true)} className="h-full w-full object-cover opacity-75 grayscale contrast-125" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-[#050505]/30 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent" />
    </div>
  );
}
