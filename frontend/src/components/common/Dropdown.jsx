import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useClickOutside } from '../../hooks/useClickOutside';

// trigger: ({ open, props }) => node.  children: ({ close }) => node
export default function Dropdown({ trigger, children, align = 'right', width = 'w-60', label }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(ref, close, open);

  return (
    <div ref={ref} className="relative">
      {trigger({ open, props: { onClick: () => setOpen((o) => !o), 'aria-haspopup': 'menu', 'aria-expanded': open } })}
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label={label}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12 }}
            className={`absolute top-full z-50 mt-2 ${width} ${align === 'right' ? 'right-0' : 'left-0'} overflow-hidden rounded-lg border border-line-3 bg-surface-2 shadow-pop`}
          >
            {children({ close })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function MenuItem({ icon: Icon, children, onClick, danger = false, as: Tag = 'button', ...rest }) {
  return (
    <Tag
      role="menuitem"
      type={Tag === 'button' ? 'button' : undefined}
      onClick={onClick}
      className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors hover:bg-white/[0.05] ${danger ? 'text-red-300' : 'text-fg-2 hover:text-fg'}`}
      {...rest}
    >
      {Icon && <Icon size={15} />}
      {children}
    </Tag>
  );
}
