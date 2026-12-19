import SlideOver from './SlideOver';
import { AiError, AiLoading, FadeItem, ICONS, InsightCard, ScoreHero, Stack, SummaryCard } from './parts';
import { aiService } from '../../services/aiService';
import { useAiRun } from '../../hooks/useAiRun';

// POST /api/ai/analyze-application/{applicationId}
export default function ScreenDrawer({ open, onClose, application }) {
  const { data, loading, error, run } = useAiRun(() => aiService.analyzeApplication(application.id), [application?.id], { open: open && Boolean(application) });
  return (
    <SlideOver open={open} onClose={onClose} kicker="AI Intelligence · Applicant Screening" title={<>Candidate <span className="serif-accent">fit</span></>} subtitle={application ? `${application.candidateName ?? 'Candidate'} · ${application.jobTitle ?? ''}` : ''}>
      {loading ? <AiLoading label="Reviewing this application against the role..." /> : error ? <AiError message={error} onRetry={run} /> : data ? (
        <Stack>
          <FadeItem><ScoreHero score={data.fitScore} kicker="Fit score" verdict={data.recommendation} /></FadeItem>
          <FadeItem><SummaryCard title="Executive summary"><p className="text-sm leading-7 text-fg-2">{data.executiveSummary}</p></SummaryCard></FadeItem>
          <FadeItem><InsightCard icon={ICONS.strengths} title="Key strengths" items={data.keyStrengths} /></FadeItem>
          <FadeItem><InsightCard icon={ICONS.weaknesses} title="Potential red flags" items={data.potentialRedFlags} empty="No red flags raised." /></FadeItem>
          <FadeItem><InsightCard icon={ICONS.questions} title="Targeted interview questions" items={data.suggestedInterviewQuestions} /></FadeItem>
        </Stack>
      ) : null}
    </SlideOver>
  );
}
