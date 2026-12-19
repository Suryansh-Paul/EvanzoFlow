import { Check, Circle } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { profileCompletion } from '../../utils/profile';

export default function ProfileCompletion({ profile, showChecklist = true, className = '' }) {
  const { percent, items } = profileCompletion(profile);
  const reduce = useReducedMotion();
  return (
    <section className={`surface p-6 ${className}`} aria-label="Profile completion">
      <div className="flex items-baseline justify-between">
        <h2 className="text-sm font-medium text-fg">Profile completion</h2>
        <span className="text-sm tabular-nums text-fg-2">{percent}%</span>
      </div>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/[0.06]" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Profile completion">
        <motion.div
          className="h-full rounded-full bg-white"
          initial={{ width: reduce ? `${percent}%` : 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: reduce ? 0 : 0.6, ease: 'easeOut' }}
        />
      </div>
      {showChecklist && (
        <ul className="mt-5 space-y-2.5">
          {items.map((i) => (
            <li key={i.key} className={`flex items-center gap-2.5 text-sm ${i.complete ? 'text-fg-3' : 'text-fg-2'}`}>
              {i.complete ? <Check size={14} className="text-white" /> : <Circle size={14} className="text-fg-3" />}
              <span className={i.complete ? 'line-through decoration-white/20' : ''}>{i.label}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
