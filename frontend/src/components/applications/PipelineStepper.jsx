import { Check } from 'lucide-react';
import { PIPELINE } from '../../constants';
import { titleCase } from '../../utils/format';

// Only statuses that exist in the backend enum are shown.
export default function PipelineStepper({ status }) {
  const index = PIPELINE.indexOf(status);
  if (index === -1) {
    return <p className="text-xs text-fg-3">{status === 'REJECTED' ? 'This application was not taken forward.' : status === 'WITHDRAWN' ? 'This application was withdrawn.' : ''}</p>;
  }
  return (
    <ol className="flex items-center" aria-label={`Progress: ${titleCase(status)}`}>
      {PIPELINE.map((step, i) => {
        const done = i < index;
        const current = i === index;
        return (
          <li key={step} className="flex flex-1 items-center last:flex-none" aria-current={current ? 'step' : undefined}>
            <div className="flex flex-col items-start gap-1.5">
              <span className={`flex h-[18px] w-[18px] items-center justify-center rounded-full border ${done ? 'border-white bg-white text-black' : current ? 'border-white bg-white/10' : 'border-line-3'}`}>
                {done ? <Check size={10} /> : current ? <span className="h-1.5 w-1.5 rounded-full bg-white" /> : null}
              </span>
              <span className={`text-[11px] ${current ? 'text-fg' : 'text-fg-3'}`}>{titleCase(step)}</span>
            </div>
            {i < PIPELINE.length - 1 && <span className={`mx-2 mb-5 h-px flex-1 ${done ? 'bg-white/60' : 'bg-line-3'}`} />}
          </li>
        );
      })}
    </ol>
  );
}
