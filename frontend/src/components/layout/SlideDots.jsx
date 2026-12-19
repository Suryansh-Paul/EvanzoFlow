// Quiet position indicator for the scroll-through sequence (desktop only).
export default function SlideDots({ items, index, onSelect }) {
  if (index < 0) return null;
  return (
    <nav aria-label="Page sequence" className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-3.5 lg:flex">
      {items.map((item, i) => (
        <button
          key={item.to}
          type="button"
          onClick={() => onSelect(item.to)}
          aria-label={item.label}
          aria-current={i === index ? 'page' : undefined}
          className="tooltip-host group flex h-4 w-4 items-center justify-center"
        >
          <span className={`block rounded-full transition-all duration-300 ${i === index ? 'h-5 w-[3px] bg-white' : 'h-[5px] w-[5px] bg-white/25 group-hover:bg-white/60'}`} />
          <span className="tooltip !left-auto !right-full !ml-0 !mr-3" aria-hidden="true">{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
