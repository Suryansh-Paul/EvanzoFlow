import { useCallback, useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { Input, Select, Textarea } from '../common/Field';
import { jobService } from '../../services/jobService';
import JdGeneratorDrawer from '../ai/JdGeneratorDrawer';
import { useMyCompany } from '../../hooks/useMyCompany';
import { Sparkles } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { JOB_TYPES, WORK_MODES } from '../../constants';
import { jobTypeLabel, num, splitSkills, workModeLabel } from '../../utils/format';
import { parseApiError } from '../../utils/errors';

const empty = { title: '', description: '', location: '', jobType: 'FULL_TIME', workMode: 'HYBRID', minSalary: '', maxSalary: '', experienceRequired: '', requiredSkills: '', minCgpa: '', applicationDeadline: '', active: true };

const fromJob = (j) => ({
  title: j.title ?? '', description: j.description ?? '', location: j.location ?? '',
  jobType: j.jobType || 'FULL_TIME', workMode: j.workMode || 'HYBRID',
  minSalary: j.minSalary ?? '', maxSalary: j.maxSalary ?? '', experienceRequired: j.experienceRequired ?? '',
  requiredSkills: splitSkills(j.requiredSkills).join(', '), minCgpa: j.minCgpa ?? '',
  applicationDeadline: j.applicationDeadline ? String(j.applicationDeadline).slice(0, 10) : '', active: j.active ?? true,
});

// Create (job == null) or edit. JobRequest has no companyId: the backend derives it from the employer.
export default function JobFormModal({ open, onClose, job, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [jdRequest, setJdRequest] = useState(null);
  const company = useMyCompany().data;

  useEffect(() => {
    if (open) {
      setForm(job ? fromJob(job) : empty);
      setErrors({});
      setFormError(null);
    }
  }, [open, job]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  // Opens the AI drawer; it calls POST /api/ai/generate-jd and hands the result to applyDraft.
  const generate = () => {
    if (!form.title.trim()) {
      setErrors((x) => ({ ...x, title: 'Add a job title first so AI knows what to write.' }));
      return;
    }
    const exp = String(form.experienceRequired).trim();
    setJdRequest({
      jobTitle: form.title.trim(),
      companyName: company?.name || job?.companyName || '',
      experienceLevel: exp ? (num(exp) !== undefined ? `${num(exp)}+ years` : exp) : '',
      workMode: workModeLabel(form.workMode),
      skills: splitSkills(form.requiredSkills),
    });
  };

  const applyDraft = useCallback((r) => {
    const list = (title, items) => (items?.length ? `${title}\n${items.map((i) => `• ${i}`).join('\n')}` : '');
    const description = [r.summary, list('Responsibilities', r.responsibilities), list('Requirements', r.requirements), list('Nice to have', r.niceToHave)].filter(Boolean).join('\n\n');
    setForm((f) => {
      const merged = splitSkills(f.requiredSkills);
      (r.suggestedSkills || []).forEach((sk) => { if (!merged.some((m) => m.toLowerCase() === String(sk).toLowerCase())) merged.push(sk); });
      return { ...f, description: description.slice(0, 4000) || f.description, requiredSkills: merged.join(', ') };
    });
    setErrors((x) => ({ ...x, description: undefined, title: undefined }));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const next = {};
    if (!form.title.trim()) next.title = 'Add a job title.';
    if (!form.description.trim()) next.description = 'Describe the role.';
    if (!form.location.trim()) next.location = 'Add a location.';
    if (form.minSalary !== '' && form.maxSalary !== '' && Number(form.minSalary) > Number(form.maxSalary)) next.maxSalary = 'Max must be at least the minimum.';
    setErrors(next);
    setFormError(null);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      const exp = String(form.experienceRequired).trim();
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        jobType: form.jobType,
        workMode: form.workMode,
        minSalary: num(form.minSalary) ?? null,
        maxSalary: num(form.maxSalary) ?? null,
        experienceRequired: exp === '' ? null : num(exp) ?? exp,
        requiredSkills: splitSkills(form.requiredSkills).join(', '),
        minCgpa: num(form.minCgpa) ?? null,
        applicationDeadline: form.applicationDeadline || null,
        active: Boolean(form.active),
      };
      const saved = job ? await jobService.update(job.id, payload) : await jobService.create(payload);
      toast.success(job ? 'Job updated.' : 'Job posted.');
      onSaved?.(saved);
      onClose();
    } catch (err) {
      const parsed = parseApiError(err);
      setErrors(parsed.fieldErrors);
      setFormError(parsed.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => !busy && onClose()}
      title={job ? 'Edit job' : 'Post a job'}
      description={job ? 'Changes are visible to candidates immediately.' : 'Candidates can apply as soon as it’s posted.'}
      size="lg"
      dismissible={!busy}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button variant="primary" type="submit" form="job-form" loading={busy}>{job ? 'Save changes' : 'Post job'}</Button>
        </>
      }
    >
      <form id="job-form" onSubmit={submit} noValidate className="space-y-5">
        {formError && <p role="alert" className="rounded-md border border-red-500/20 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200">{formError}</p>}
        <Input label="Job title" value={form.title} onChange={set('title')} error={errors.title} placeholder="Senior Frontend Engineer" data-autofocus />
        <div className="grid gap-5 sm:grid-cols-3">
          <Input label="Location" value={form.location} onChange={set('location')} error={errors.location} placeholder="Bengaluru" />
          <Select label="Job type" value={form.jobType} onChange={set('jobType')} error={errors.jobType}>{JOB_TYPES.map((t) => <option key={t} value={t}>{jobTypeLabel(t)}</option>)}</Select>
          <Select label="Work mode" value={form.workMode} onChange={set('workMode')} error={errors.workMode}>{WORK_MODES.map((t) => <option key={t} value={t}>{workModeLabel(t)}</option>)}</Select>
        </div>
        <div className="grid gap-5 sm:grid-cols-4">
          <Input label="Min salary (LPA)" type="number" min="0" step="0.1" value={form.minSalary} onChange={set('minSalary')} error={errors.minSalary} />
          <Input label="Max salary (LPA)" type="number" min="0" step="0.1" value={form.maxSalary} onChange={set('maxSalary')} error={errors.maxSalary} />
          <Input label="Experience (years)" value={form.experienceRequired} onChange={set('experienceRequired')} error={errors.experienceRequired} placeholder="2" />
          <Input label="Min CGPA" type="number" min="0" max="10" step="0.1" value={form.minCgpa} onChange={set('minCgpa')} error={errors.minCgpa} />
        </div>
        <Input label="Required skills" value={form.requiredSkills} onChange={set('requiredSkills')} error={errors.requiredSkills} placeholder="React, Node.js, SQL" hint="Comma-separated." />
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Application deadline" type="date" value={form.applicationDeadline} onChange={set('applicationDeadline')} error={errors.applicationDeadline} className="[color-scheme:dark]" />
          <label className="flex cursor-pointer items-center gap-3 self-end pb-2.5 text-sm text-fg-2">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))} className="h-4 w-4 rounded border-line-3 bg-surface-2 accent-white" />
            Accepting applications
          </label>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3">
          <p className="text-xs leading-5 text-fg-3">Add a title (and optionally skills) and let AI draft the description.</p>
          <Button size="sm" variant="secondary" icon={Sparkles} onClick={generate} disabled={busy}>Generate with AI</Button>
        </div>
        <Textarea label="Description" rows={7} maxLength={4000} value={form.description} onChange={set('description')} error={errors.description} hint={`${form.description.length}/4000`} />
      </form>
      <JdGeneratorDrawer request={jdRequest} onClose={() => setJdRequest(null)} onResult={applyDraft} />
    </Modal>
  );
}
