import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { Select, Textarea } from '../common/Field';
import { applicationService } from '../../services/applicationService';
import { useToast } from '../../context/ToastContext';
import { EMPLOYER_SETTABLE_STATUSES } from '../../constants';
import { titleCase } from '../../utils/format';
import { errorMessage } from '../../utils/errors';

// PUT /api/application/{id}/status  { status, notes }
export default function StatusModal({ open, onClose, application, onSaved }) {
  const toast = useToast();
  const [status, setStatus] = useState('SCREENING');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (open && application) {
      setStatus(EMPLOYER_SETTABLE_STATUSES.includes(application.status) ? application.status : 'SCREENING');
      setNotes('');
      setError(null);
    }
  }, [open, application]);

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const updated = await applicationService.updateStatus(application.id, { status, notes: notes.trim() });
      toast.success(`Moved ${application.candidateName ?? 'applicant'} to ${titleCase(status)}.`);
      onSaved?.({ ...application, ...(updated || {}), status });
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={() => !busy && onClose()} title="Update status" description={application ? `${application.candidateName ?? 'Candidate'} · ${application.jobTitle ?? ''}` : undefined} size="sm" dismissible={!busy}
      footer={<><Button variant="ghost" onClick={onClose} disabled={busy}>Cancel</Button><Button variant="primary" type="submit" form="status-form" loading={busy}>Save</Button></>}>
      <form id="status-form" onSubmit={submit} className="space-y-5">
        {error && <p role="alert" className="rounded-md border border-red-500/20 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200">{error}</p>}
        <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value)} data-autofocus>
          {EMPLOYER_SETTABLE_STATUSES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
        </Select>
        <Textarea label="Notes (optional)" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </form>
    </Modal>
  );
}
