import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';

const FOCUSABLE = 'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

// Right-hand editorial drawer. Focus/scroll-lock effect depends on `open` only, so re-renders never steal focus.
export default function SlideOver({ open, onClose, kicker = 'AI Intelligence', title, subtitle, children, footer }) {
  const titleId = useId();
  const panel = useRef(null);
  const reduce = useReducedMotion();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const t = setTimeout(() => {
      const target = panel.current?.querySelector('[data-autofocus]') || panel.current;
      target?.focus();
    }, 40);
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation(); // capture phase: a parent modal must not also close
        onCloseRef.current?.();
        return;
      }
      if (e.key === 'Tab' && panel.current) {
        const nodes = [...panel.current.querySelectorAll(FOCUSABLE)];
        if (!nodes.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      clearTimeout(t);
      document.removeEventListener('keydown', onKey, true);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[95]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.3 }}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={() => onCloseRef.current?.()} aria-hidden="true" />
          <motion.aside
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            initial={{ x: reduce ? 0 : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: reduce ? 0 : '100%' }}
            transition={{ duration: reduce ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-0 flex h-full w-full max-w-[520px] flex-col border-l border-white/10 bg-black shadow-pop outline-none"
          >
            <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-white/10 bg-black/80 px-7 py-6 backdrop-blur-md">
              <div className="min-w-0">
                <p className="mb-3 text-[10.5px] font-medium uppercase tracking-[0.22em] text-fg-3">{kicker}</p>
                <h2 id={titleId} className="display-sans text-[26px] leading-tight text-fg">{title}</h2>
                {subtitle && <p className="mt-2 truncate text-sm text-fg-3">{subtitle}</p>}
              </div>
              <button type="button" onClick={onClose} aria-label="Close panel" className="-mr-2 mt-0.5 rounded-full border border-white/10 p-2 text-fg-2 transition-colors hover:border-white/30 hover:text-fg"><X size={16} /></button>
            </header>
            <div className="flex-1 overflow-y-auto overscroll-contain px-7 py-8">{children}</div>
            {footer && <div className="border-t border-white/10 bg-black/80 px-7 py-4 backdrop-blur-md">{footer}</div>}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
