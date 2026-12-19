import { useEffect, useState } from 'react';
import SlideOver from './SlideOver';
import { AiError, AiLoading, FadeItem, ICONS, InsightCard, ScoreHero, SkillPills, Stack } from './parts';
import { Select } from '../common/Field';
import { aiService } from '../../services/aiService';
import { resumeService } from '../../services/resumeService';
import { useAuth } from '../../context/AuthContext';
import { useAiRun } from '../../hooks/useAiRun';

const latestFirst = (a, b) => (new Date(b.uploadedAt || 0) - new Date(a.uploadedAt || 0)) || (Number(b.id) - Number(a.id));

// POST /api/ai/job-gap/{jobId}[?resumeId=]
export default function JobGapDrawer({ open, onClose, job }) {
  const { profile } = useAuth();
  const [resumes, setResumes] = useState([]);
  const [resumeId, setResumeId] = useState(''); // '' = backend default (latest)

  useEffect(() => {
    if (!open) return undefined;
    setResumeId('');
    let alive = true;
    resumeService.list().then((l) => alive && setResumes(l.filter((r) => r.userId == null || r.userId === profile?.id).sort(latestFirst))).catch(() => {});
    return () => { alive = false; };
  }, [open, profile?.id]);

  const { data, loading, error, run } = useAiRun(() => aiService.jobGap(job.id, resumeId || undefined), [job?.id, resumeId], { open });

  return (
    <SlideOver open={open} onClose={onClose} kicker="AI Intelligence · Match Report" title={<>Role <span className="serif-accent">match</span></>} subtitle={job ? `${job.title}${job.companyName ? ` · ${job.companyName}` : ''}` : ''}>
      {resumes.length > 0 && (
        <div className="mb-7">
          <Select label="Resume" value={resumeId} onChange={(e) => setResumeId(e.target.value)}>
            <option value="">{resumes[0].fileName} · latest</option>
            {resumes.slice(1).map((r) => <option key={r.id} value={r.id}>{r.fileName}</option>)}
          </Select>
        </div>
      )}
      {loading ? <AiLoading label="Analyzing resume against role requirements..." /> : error ? <AiError message={error} onRetry={run} /> : data ? (
        <Stack key={`${job?.id}-${resumeId}`}>
          <FadeItem><ScoreHero score={data.matchPercentage} kicker="Match percentage" verdict={data.verdict} /></FadeItem>
          <FadeItem><InsightCard title="Matched skills"><SkillPills items={data.matchedSkills} variant="matched" /></InsightCard></FadeItem>
          <FadeItem><InsightCard title="Missing skills"><SkillPills items={data.missingSkills} variant="missing" /></InsightCard></FadeItem>
          <FadeItem><InsightCard icon={ICONS.gaps} title="Experience gaps" items={data.experienceGaps} empty="No experience gaps found." /></FadeItem>
          <FadeItem><InsightCard icon={ICONS.tips} title="Resume tailoring tips" items={data.resumeTailoringTips} /></FadeItem>
        </Stack>
      ) : null}
    </SlideOver>
  );
}
