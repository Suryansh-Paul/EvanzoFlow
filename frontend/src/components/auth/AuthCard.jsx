import { motion, useReducedMotion } from 'framer-motion';
import Logo from '../brand/Logo';

export default function AuthCard({ heading, children, footer }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-[440px]"
    >
      <div className="mb-9 flex flex-col items-center text-center">
        <Logo size={48} wordmarkClass="text-[18px]" />
        <p className="mt-5 max-w-sm text-[15px] leading-6 text-fg-2">The hiring platform where <span className="serif-accent text-fg">tech talent</span> and great teams find each other.</p>
      </div>
      <div className="glass rounded-2xl p-7 shadow-pop">
        {heading && <h1 className="mb-6 text-sm font-medium text-fg-2">{heading}</h1>}
        {children}
      </div>
      {footer && <div className="mt-6 text-center text-sm text-fg-2">{footer}</div>}
    </motion.div>
  );
}
