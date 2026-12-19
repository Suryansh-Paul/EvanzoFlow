import { ChevronLeft, ChevronRight } from 'lucide-react';

// `page` is zero-based, matching Spring's Page.number.
export default function Pagination({ page, totalPages, onChange }) {
  if (!totalPages || totalPages <= 1) return null;
  const btn = 'inline-flex h-9 items-center gap-1 rounded-md border border-line-3 bg-surface-3 px-3 text-sm text-fg-2 transition-colors hover:text-fg disabled:cursor-not-allowed disabled:opacity-40';
  return (
    <nav className="mt-8 flex items-center justify-between" aria-label="Pagination">
      <button type="button" className={btn} disabled={page <= 0} onClick={() => onChange(page - 1)}>
        <ChevronLeft size={15} /> Previous
      </button>
      <span className="text-sm text-fg-3">Page {page + 1} of {totalPages}</span>
      <button type="button" className={btn} disabled={page + 1 >= totalPages} onClick={() => onChange(page + 1)}>
        Next <ChevronRight size={15} />
      </button>
    </nav>
  );
}
