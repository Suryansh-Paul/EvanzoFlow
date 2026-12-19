import { motion, useReducedMotion } from 'framer-motion';

// Scroll-triggered fade (+ tiny rise). Restrained, runs once.
export function Reveal({ children, delay = 0, y = 18, className = '', as = 'div' }) {
  const reduce = useReducedMotion();
  const Comp = motion[as] || motion.div;
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : y, filter: reduce ? 'none' : 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: reduce ? 0 : 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Comp>
  );
}

// Word-by-word blur/fade headline. segments: [{ t: 'Hire', serif?: true }]
export function AnimatedHeadline({ segments, className = '', delay = 0.1, as: Tag = 'h1' }) {
  const reduce = useReducedMotion();
  let i = 0;
  return (
    <Tag className={className}>
      {segments.map((seg, si) =>
        seg.t.split(' ').filter(Boolean).map((word) => {
          const k = i++;
          return (
            <motion.span
              key={`${si}-${k}`}
              className={`mr-[0.26em] inline-block ${seg.serif ? 'serif-accent' : ''}`}
              initial={{ opacity: 0, y: reduce ? 0 : 14, filter: reduce ? 'none' : 'blur(12px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: reduce ? 0 : 0.8, delay: reduce ? 0 : delay + k * 0.07, ease: [0.22, 1, 0.36, 1] }}
            >
              {word}
            </motion.span>
          );
        }),
      )}
    </Tag>
  );
}
