import { useEffect, useRef, useState } from 'react';
import { FileText, Upload } from 'lucide-react';
import SlideOver from './SlideOver';
import { AiError, AiLoading, FadeItem, ICONS, InsightCard, MiniMeter, ScoreHero, SkillPills, Stack } from './parts';
import Button from '../common/Button';
import { Input } from '../common/Field';
import { aiService, aiErrorMessage } from '../../services/aiService';
import { useToast } from '../../context/ToastContext';

export const RESUME_ACCEPT = '.pdf,.docx';
export const isResumeFile = (f) => /\.(pdf|docx)$/i.test(f?.name || '');

// POST /api/ai/score-resume (multipart: file, targetRole)
export default function AtsScoreDrawer({ open, onClose, initialFile = null, initialRole = '' }) {
  const toast = useToast();
  const input = useRef(null);
  const [file, setFile] = useState(null);
  const [role, setRole] = useState('');
  const [state, setState] = useState({ data: null, loading: false, error: null });

  useEffect(() => {
    if (open) {
      setFile(initialFile);
      setRole(initialRole);
      setState({ data: null, loading: false, error: null });
    }
  }, [open, initialFile, initialRole]);

  const pick = (f) => {
    if (!f) return;
    if (!isResumeFile(f)) return toast.error('Please choose a .pdf or .docx file.');
    setFile(f);
  };

  const analyse = async () => {
    if (!file || state.loading) return;
    setState({ data: null, loading: true, error: null });
    try {
      const data = await aiService.scoreResume(file, role);
      setState({ data, loading: false, error: null });
    } catch (err) {
      const message = aiErrorMessage(err);
      setState({ data: null, loading: false, error: message });
      toast.error(message);
    }
  };

  const { data, loading, error } = state;
  return (
    <SlideOver open={open} onClose={onClose} kicker="AI Intelligence · ATS Report" title={<>Resume <span className="serif-accent">score</span></>} subtitle={data || loading ? `${file?.name ?? ''}` : 'See how an applicant tracking system reads your resume.'}>
      {loading ? <AiLoading label="Analyzing resume against role requirements..." /> : data ? (
        <Stack>
          <FadeItem><ScoreHero score={data.overallScore} kicker="Overall score" verdict={Number(data.overallScore) >= 80 ? 'Strong Resume' : Number(data.overallScore) >= 60 ? 'Solid, can improve' : 'Needs work'}><MiniMeter label="ATS compatibility" value={data.atsScore} /></ScoreHero></FadeItem>
          <FadeItem><InsightCard icon={ICONS.strengths} title="Strengths" items={data.strengths} /></FadeItem>
          <FadeItem><InsightCard icon={ICONS.weaknesses} title="Weaknesses" items={data.weaknesses} empty="No major weaknesses found." /></FadeItem>
          <FadeItem><InsightCard title="Missing keywords"><SkillPills items={data.missingKeywords} variant="missing" /></InsightCard></FadeItem>
          <FadeItem><InsightCard icon={ICONS.tips} title="Improvement tips" items={data.improvementTips} /></FadeItem>
          <FadeItem><Button className="w-full" onClick={() => setState({ data: null, loading: false, error: null })}>Score another resume</Button></FadeItem>
        </Stack>
      ) : (
        <div className="space-y-6">
          {error && <AiError message={error} />}
          <button type="button" onClick={() => input.current?.click()} className="flex w-full flex-col items-center gap-3 rounded-xl border border-dashed border-white/20 bg-white/[0.02] px-6 py-10 text-center transition-colors hover:border-white/40">
            {file ? <FileText size={22} className="text-fg-2" /> : <Upload size={22} className="text-fg-3" />}
            <span className="text-sm text-fg">{file ? file.name : 'Choose a PDF or DOCX'}</span>
            {file && <span className="text-xs text-fg-3">Click to replace</span>}
          </button>
          <input ref={input} type="file" accept={RESUME_ACCEPT} className="sr-only" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
          <Input label="Target role (optional)" placeholder="Software Engineer" value={role} onChange={(e) => setRole(e.target.value)} />
          <Button variant="primary" className="w-full" disabled={!file} onClick={analyse}>Analyse resume</Button>
        </div>
      )}
    </SlideOver>
  );
}
