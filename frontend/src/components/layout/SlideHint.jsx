import { ArrowDown } from 'lucide-react';

// Closing cue at the end of a page: where scrolling on will lead.
export default function SlideHint({ next, onGo }) {
  if (!next) return null;
  return (
    <div className="mt-28 flex justify-center">
      <button type="button" onClick={onGo} className="group inline-flex flex-col items-center gap-4 text-[13px] text-fg-3 transition-colors hover:text-fg-2">
        <span>Next · <span className="serif-accent text-[15px] text-fg-2">{next.label}</span></span>
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line-3 transition-colors group-hover:border-white/40 group-hover:text-white">
          <ArrowDown size={15} />
        </span>
      </button>
    </div>
  );
}
