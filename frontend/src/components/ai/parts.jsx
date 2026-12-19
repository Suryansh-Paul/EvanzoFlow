import { motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, HelpCircle, Lightbulb, Target, ThumbsUp } from 'lucide-react';
import { Skeleton } from '../common/Skeleton';

export const ICONS = { strengths: ThumbsUp, weaknesses: AlertTriangle, gaps: Target, tips: Lightbulb, questions: HelpCircle, ok: CheckCircle2 };
const clamp = (n) => Math.max(0, Math.min(100, Number(n) || 0));

/* ------- staggered fade-up for result sections ------- */
const container = { hidden: {}, show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } } };
export function Stack({ children, className = 'space-y-5' }) {
  const reduce = useReducedMotion();
  return <motion.div className={className} variants={container} initial={reduce ? 'show' : 'hidden'} animate="show">{children}</motion.div>;
}
export function FadeItem({ children, className = '' }) {
  return <motion.div className={className} variants={item}>{children}</motion.div>;
}

/* ------- verdict / recommendation pill ------- */
export function VerdictPill({ value }) {
  const v = String(value || '').toLowerCase();
  const cls = /strong/.test(v) && !/weak|reject/.test(v) ? 'bg-white text-black border-white'
    : /(interview|good|match|hire)/.test(v) && !/no |not |weak|reject/.test(v) ? 'border-white/60 bg-white/10 text-white'
    : /(maybe|partial|moderate|fair)/.test(v) ? 'border-white/25 bg-white/[0.04] text-fg-2'
    : 'border-white/15 text-fg-3';
  return <span className={`inline-flex items-center rounded-full border px-4 py-1.5 text-xs font-semibold tracking-wide ${cls}`}>{value || '—'}</span>;
}
export const RecommendationBadge = VerdictPill;

/* ------- animated radial score ring ------- */
export function ScoreRing({ value, size = 132 }) {
  const reduce = useReducedMotion();
  const v = clamp(value);
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={`Score ${Math.round(v)} out of 100`} className="-rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="6" />
        <motion.circle cx="60" cy="60" r={r} fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeDasharray={c}
          initial={{ strokeDashoffset: reduce ? c * (1 - v / 100) : c }} animate={{ strokeDashoffset: c * (1 - v / 100) }} transition={{ duration: reduce ? 0 : 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.15 }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="display-sans text-[38px] leading-none tabular-nums text-fg">{Math.round(v)}</span>
        <span className="mt-1 text-[10px] uppercase tracking-[0.2em] text-fg-3">/ 100</span>
      </div>
    </div>
  );
}

// Hero card: ring + kicker + verdict + optional secondary meter.
export function ScoreHero({ score, kicker, verdict, children }) {
  return (
    <div className="flex items-center gap-6 rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.015] p-6">
      <ScoreRing value={score} />
      <div className="min-w-0 flex-1">
        <p className="mb-3 text-[10.5px] font-medium uppercase tracking-[0.22em] text-fg-3">{kicker}</p>
        {verdict && <VerdictPill value={verdict} />}
        {children && <div className="mt-5">{children}</div>}
      </div>
    </div>
  );
}

export function MiniMeter({ label, value }) {
  const v = clamp(value);
  return (
    <div>
      <div className="flex items-baseline justify-between text-xs"><span className="text-fg-3">{label}</span><span className="tabular-nums text-fg">{Math.round(v)}%</span></div>
      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full rounded-full bg-white" initial={{ width: 0 }} animate={{ width: `${v}%` }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.3 }} /></div>
    </div>
  );
}

/* ------- insight cards ------- */
export function InsightCard({ icon: Icon, title, items = [], children, empty = 'Nothing to flag.' }) {
  return (
    <section className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
      <h3 className="mb-3.5 flex items-center gap-2.5 text-[13px] font-medium text-fg">
        {Icon && <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-fg-2"><Icon size={14} /></span>}
        {title}
      </h3>
      {children ?? (items?.length ? (
        <ul className="space-y-2.5">
          {items.map((t, i) => <li key={i} className="flex gap-3 text-sm leading-6 text-fg-2"><span aria-hidden="true" className="mt-[11px] h-px w-3 shrink-0 bg-white/40" />{t}</li>)}
        </ul>
      ) : <p className="text-sm text-fg-3">{empty}</p>)}
    </section>
  );
}

/* ------- skill / keyword pills: matched = solid light, missing = dashed ------- */
export function SkillPills({ items = [], variant = 'matched' }) {
  if (!items?.length) return <p className="text-sm text-fg-3">None.</p>;
  const cls = variant === 'matched' ? 'border border-white/30 bg-white/10 text-white' : 'border border-dashed border-white/25 text-fg-3';
  return <ul className="flex flex-wrap gap-2">{items.map((k) => <li key={k} className={`rounded-full px-3 py-1 text-xs ${cls}`}>{k}</li>)}</ul>;
}

export function SummaryCard({ title, children }) {
  return (
    <section className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
      <h3 className="mb-3 text-[10.5px] font-medium uppercase tracking-[0.22em] text-fg-3">{title}</h3>
      {children}
    </section>
  );
}

/* ------- premium loading + errors ------- */
export function AiLoading({ label = 'Analyzing…' }) {
  return (
    <div role="status" aria-live="polite" className="space-y-6">
      <p className="animate-pulse text-sm tracking-wide text-fg-2">{label}</p>
      <div className="flex items-center gap-6 rounded-2xl border border-white/10 p-6"><Skeleton className="h-[132px] w-[132px] rounded-full" /><div className="flex-1 space-y-3"><Skeleton className="h-3 w-24" /><Skeleton className="h-7 w-32 rounded-full" /><Skeleton className="h-2 w-full" /></div></div>
      {[0, 1, 2].map((i) => <div key={i} className="space-y-3 rounded-xl border border-white/10 p-4"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-5/6" /></div>)}
    </div>
  );
}

export function AiError({ message, onRetry }) {
  return (
    <div role="alert" className="rounded-xl border border-white/15 bg-white/[0.03] p-5">
      <p className="text-sm leading-6 text-fg">{message}</p>
      {onRetry && <button type="button" onClick={onRetry} className="mt-3 text-sm text-white underline underline-offset-4">Try again</button>}
    </div>
  );
}
