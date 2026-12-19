import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { DateTimePicker, Input, Select, Textarea } from '../common/Field';
import InterviewLocationPicker from './InterviewLocationPicker';
import { interviewService } from '../../services/interviewService';
import { useToast } from '../../context/ToastContext';
import { INTERVIEW_STATUSES } from '../../constants';
import { toInputValue, toLocalDateTime } from '../../utils/date';
import { titleCase } from '../../utils/format';
import { parseApiError } from '../../utils/errors';

const ROUNDS = ['Screening call', 'Technical interview', 'Take-home review', 'Panel interview', 'Final interview'];
const MODES = ['Video call', 'Phone', 'On-site'];

const blank = { applicationId: '', round: '', interviewDate: '', mode: 'Video call', feedback: '', status: 'SCHEDULED' };

/**
 * Schedule (interview == null) or edit an interview.
 * `applications` are the choices for new interviews; `presetApplication` locks the choice.
 */
export default function InterviewFormModal({ open, onClose, interview, applications = [], presetApplication, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [location, setLocation] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setFormError(null);
    setLocation(null);
    setForm(
      interview
        ? { applicationId: interview.applicationId, round: interview.round || '', interviewDate: toInputValue(interview.interviewDate), mode: interview.mode || '', feedback: interview.feedback || '', status: interview.status }
        : { ...blank, applicationId: presetApplication?.id ?? '' },
    );
  }, [open, interview, presetApplication]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const next = {};
    if (!form.applicationId) next.applicationId = 'Choose an application.';
    if (!form.round.trim()) next.round = 'Add the interview round.';
    if (!form.interviewDate) next.interviewDate = 'Pick a date and time.';
    if (!form.mode.trim()) next.mode = 'Add how the interview will take place.';
    setErrors(next);
    setFormError(null);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      const payload = {
        round: form.round.trim(),
        interviewDate: toLocalDateTime(form.interviewDate),
        mode: form.mode.trim(),
        feedback: form.feedback.trim(),
        status: form.status,
        applicationId: Number(form.applicationId),
      };
      const saved = interview ? await interviewService.update(interview.id, payload) : await interviewService.create(payload);
      toast.success(interview ? 'Interview updated.' : 'Interview scheduled.');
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

  const lockedApplication = interview || presetApplication;
  const lockedLabel = interview
    ? `${interview.candidateName} · ${interview.jobTitle}`
    : presetApplication
      ? `${presetApplication.candidateName ?? 'Candidate'} · ${presetApplication.jobTitle ?? 'Role'}`
      : '';

  return (
    <Modal
      open={open}
      onClose={() => !busy && onClose()}
      title={interview ? 'Edit interview' : 'Schedule interview'}
      description="The candidate will see this on their interview calendar."
      size="lg"
      dismissible={!busy}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button variant="primary" type="submit" form="interview-form" loading={busy}>{interview ? 'Save changes' : 'Schedule'}</Button>
        </>
      }
    >
      <form id="interview-form" onSubmit={submit} noValidate className="space-y-5">
        {formError && <p role="alert" className="rounded-md border border-red-500/20 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200">{formError}</p>}

        {lockedApplication ? (
          <Input label="Application" value={lockedLabel} disabled />
        ) : (
          <Select label="Application" value={form.applicationId} onChange={set('applicationId')} error={errors.applicationId} data-autofocus>
            <option value="">Select a candidate and role…</option>
            {applications.map((a) => (
              <option key={a.id} value={a.id}>{a.candidateName ?? `Candidate #${a.candidateId}`} — {a.jobTitle ?? `Job #${a.jobId}`}</option>
            ))}
          </Select>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Input label="Round" value={form.round} onChange={set('round')} error={errors.round} list="interview-rounds" placeholder="Technical interview" />
            <datalist id="interview-rounds">{ROUNDS.map((r) => <option key={r} value={r} />)}</datalist>
          </div>
          <div>
            <Input label="Mode" value={form.mode} onChange={set('mode')} error={errors.mode} list="interview-modes" />
            <datalist id="interview-modes">{MODES.map((m) => <option key={m} value={m} />)}</datalist>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <DateTimePicker label="Date & time" value={form.interviewDate} onChange={set('interviewDate')} error={errors.interviewDate} />
          <Select label="Status" value={form.status} onChange={set('status')} error={errors.status}>
            {INTERVIEW_STATUSES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
          </Select>
        </div>

        <InterviewLocationPicker value={location} onChange={setLocation} />

        <Textarea label="Feedback (optional)" rows={3} value={form.feedback} onChange={set('feedback')} hint="Visible to the candidate." />
      </form>
    </Modal>
  );
}
