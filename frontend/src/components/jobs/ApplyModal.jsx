import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { Input, Select, Textarea } from '../common/Field';
import { applicationService } from '../../services/applicationService';
import { resumeService } from '../../services/resumeService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { parseApiError } from '../../utils/errors';
import { formatMediaUrl } from '../../utils/media';
import { ExternalLink } from 'lucide-react';

const fromProfile = (p = {}) => ({
  notes: '',
  highestEducation: p.highestEducation ?? '',
  collegeName: p.collegeName ?? '',
  currentCgpa: p.currentCgpa ?? '',
  tenthPercentage: p.tenthPercentage ?? '',
  twelfthPercentage: p.twelfthPercentage ?? '',
  resumeLink: p.resumeLink ?? '',
});

// One-click academic snapshot: fields are pre-filled from the profile and can be reviewed/overridden.
export default function ApplyModal({ open, onClose, job, companyName, onApplied }) {
  const { profile } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState(fromProfile(profile));
  const [resumes, setResumes] = useState([]);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!open) return undefined;
    setForm(fromProfile(profile));
    setErrors({});
    setError(null);
    let alive = true;
    resumeService.list().then((r) => alive && setResumes(r.filter((x) => x.fileUrl))).catch(() => {});
    return () => { alive = false; };
  }, [open, profile]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const belowCgpa = job?.minCgpa != null && form.currentCgpa !== '' && Number(form.currentCgpa) < Number(job.minCgpa);

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    setErrors({});
    try {
      const application = await applicationService.create({ jobId: job.id, ...form, notes: form.notes.trim() });
      toast.success('Application submitted.');
      onApplied?.(application);
      onClose();
    } catch (err) {
      const parsed = parseApiError(err);
      setErrors(parsed.fieldErrors);
      setError(parsed.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => !busy && onClose()}
      title={`Apply to ${job?.title ?? 'this role'}`}
      description={companyName ? `at ${companyName}` : undefined}
      size="lg"
      dismissible={!busy}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button variant="primary" type="submit" form="apply-form" loading={busy}>Submit application</Button>
        </>
      }
    >
      <form id="apply-form" onSubmit={submit} className="space-y-5">
        {error && <p role="alert" className="rounded-md border border-red-500/20 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200">{error}</p>}
        <p className="text-xs text-fg-3">Your academic snapshot is pre-filled from your profile. Review or override anything before sending.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Highest education" value={form.highestEducation} onChange={set('highestEducation')} error={errors.highestEducation} placeholder="B.Tech Computer Science" />
          <Input label="College" value={form.collegeName} onChange={set('collegeName')} error={errors.collegeName} />
          <Input label="Current CGPA" type="number" step="0.01" min="0" max="10" value={form.currentCgpa} onChange={set('currentCgpa')} error={errors.currentCgpa} hint={belowCgpa ? `This role asks for ${job.minCgpa}+ CGPA. You can still apply.` : undefined} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="10th %" type="number" step="0.01" min="0" max="100" value={form.tenthPercentage} onChange={set('tenthPercentage')} error={errors.tenthPercentage} />
            <Input label="12th %" type="number" step="0.01" min="0" max="100" value={form.twelfthPercentage} onChange={set('twelfthPercentage')} error={errors.twelfthPercentage} />
          </div>
        </div>
        {resumes.length > 0 && (
          <Select label="Use a saved resume" value="" onChange={(e) => e.target.value && setForm((f) => ({ ...f, resumeLink: e.target.value }))}>
            <option value="">Choose…</option>
            {resumes.map((r) => <option key={r.id} value={r.fileUrl}>{r.fileName}</option>)}
          </Select>
        )}
        <div>
          <Input label="Resume link" value={form.resumeLink} onChange={set('resumeLink')} error={errors.resumeLink} placeholder="https://…" />
          {form.resumeLink && <a href={formatMediaUrl(form.resumeLink, 'resumes')} target="_blank" rel="noreferrer noopener" className="mt-2 inline-flex items-center gap-1.5 text-xs text-white hover:underline">Preview resume<ExternalLink size={12} /></a>}
        </div>
        <Textarea label="Note to the employer (optional)" rows={3} value={form.notes} onChange={set('notes')} error={errors.notes} placeholder="Anything you’d like them to know." />
      </form>
    </Modal>
  );
}
