import { useEffect, useRef } from 'react';
import SlideOver from './SlideOver';
import Button from '../common/Button';
import { AiError, AiLoading, FadeItem, ICONS, InsightCard, SkillPills, Stack, SummaryCard } from './parts';
import { aiService } from '../../services/aiService';
import { useAiRun } from '../../hooks/useAiRun';

// POST /api/ai/generate-jd. `request` is created on click; the result is also pushed into the form via onResult.
export default function JdGeneratorDrawer({ request, onClose, onResult }) {
  const open = Boolean(request);
  const { data, loading, error, run } = useAiRun(() => aiService.generateJd(request), [request], { open });
  const applied = useRef(null);
  useEffect(() => {
    if (data && applied.current !== data) {
      applied.current = data;
      onResult?.(data);
    }
  }, [data, onResult]);

  return (
    <SlideOver
      open={open}
      onClose={onClose}
      kicker="AI Intelligence · Job Description Draft"
      title={<>Job <span className="serif-accent">description</span></>}
      subtitle={request ? `${request.jobTitle}${request.companyName ? ` · ${request.companyName}` : ''}` : ''}
      footer={data ? <div className="flex gap-3"><Button className="flex-1" onClick={run}>Regenerate</Button><Button variant="primary" className="flex-1" onClick={onClose}>Back to form</Button></div> : null}
    >
      {loading ? <AiLoading label="Drafting a job description from your inputs..." /> : error ? <AiError message={error} onRetry={run} /> : data ? (
        <Stack>
          <FadeItem><p className="rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm text-fg">Draft applied to your form. Review it, then post.</p></FadeItem>
          <FadeItem><SummaryCard title="Summary"><p className="text-sm leading-7 text-fg-2">{data.summary}</p></SummaryCard></FadeItem>
          <FadeItem><InsightCard icon={ICONS.ok} title="Responsibilities" items={data.responsibilities} /></FadeItem>
          <FadeItem><InsightCard icon={ICONS.gaps} title="Requirements" items={data.requirements} /></FadeItem>
          <FadeItem><InsightCard icon={ICONS.tips} title="Nice to have" items={data.niceToHave} empty="None listed." /></FadeItem>
          <FadeItem><InsightCard title="Suggested skills"><SkillPills items={data.suggestedSkills} variant="matched" /></InsightCard></FadeItem>
        </Stack>
      ) : null}
    </SlideOver>
  );
}
