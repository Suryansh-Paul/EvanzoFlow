import { useEffect, useRef, useState } from 'react';
import { ExternalLink, FileText, Gauge, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import { Input } from '../components/common/Field';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { SkeletonList } from '../components/common/Skeleton';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useAsync } from '../hooks/useAsync';
import { resumeService } from '../services/resumeService';
import { aiService, aiErrorMessage } from '../services/aiService';
import AtsScoreDrawer, { RESUME_ACCEPT, isResumeFile } from '../components/ai/AtsScoreDrawer';
import { formatDate } from '../utils/date';
import { formatMediaUrl } from '../utils/media';
import { parseApiError } from '../utils/errors';

function ResumeModal({ open, onClose, resume, userId, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({ fileName: '', fileUrl: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setForm({ fileName: resume?.fileName || '', fileUrl: resume?.fileUrl || '' });
      setErrors({});
      setFormError(null);
    }
  }, [open, resume]);

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const next = {};
    if (!form.fileName.trim()) next.fileName = 'Give the resume a name.';
    if (!form.fileUrl.trim()) next.fileUrl = 'Add a link to the document.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    setFormError(null);
    try {
      const payload = { fileName: form.fileName.trim(), fileUrl: form.fileUrl.trim(), score: resume?.score ?? null, userId };
      const saved = resume ? await resumeService.update(resume.id, payload) : await resumeService.create(payload);
      toast.success(resume ? 'Resume updated.' : 'Resume added.');
      onSaved(saved);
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
      title={resume ? 'Edit resume' : 'Add a resume'}
      description="Link to a document hosted elsewhere (e.g. a shared drive)."
      size="sm"
      dismissible={!busy}
      footer={<><Button variant="ghost" onClick={onClose} disabled={busy}>Cancel</Button><Button variant="primary" type="submit" form="resume-form" loading={busy}>{resume ? 'Save' : 'Add resume'}</Button></>}
    >
      <form id="resume-form" onSubmit={submit} noValidate className="space-y-5">
        {formError && <p role="alert" className="rounded-md border border-red-500/20 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200">{formError}</p>}
        <Input label="Name" value={form.fileName} onChange={(e) => setForm((f) => ({ ...f, fileName: e.target.value }))} error={errors.fileName} placeholder="Alex Morgan – Resume 2026" data-autofocus />
        <Input label="Link" value={form.fileUrl} onChange={(e) => setForm((f) => ({ ...f, fileUrl: e.target.value }))} error={errors.fileUrl} placeholder="https://…" />
      </form>
    </Modal>
  );
}

// Drag-and-drop / picker for .pdf and .docx. POST /api/resume/upload (multipart, field "file").
function UploadCard({ onUploaded, onScore }) {
  const toast = useToast();
  const input = useRef(null);
  const [file, setFile] = useState(null);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);

  const pick = (f) => {
    if (!f) return;
    if (!isResumeFile(f)) return toast.error('Please choose a .pdf or .docx file.');
    setFile(f);
  };
  const upload = async () => {
    if (!file || busy) return;
    setBusy(true);
    try {
      await aiService.uploadResume(file);
      toast.success('Resume uploaded.');
      setFile(null);
      onUploaded();
    } catch (err) {
      toast.error(aiErrorMessage(err, 'Upload failed. Please try again.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="surface mb-10 p-6" aria-label="Upload a resume">
      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files?.[0]); }}
        className={`flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-9 text-center transition-colors ${over ? 'border-white/60 bg-white/[0.06]' : 'border-white/15 bg-white/[0.02]'}`}
      >
        {file ? <FileText size={22} className="text-fg-2" /> : <Upload size={22} className="text-fg-3" />}
        <p className="text-sm text-fg">{file ? file.name : 'Drag and drop your resume here'}</p>
        <p className="text-xs text-fg-3">{file ? `${(file.size / 1024).toFixed(0)} KB` : 'PDF or DOCX'}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <Button size="sm" onClick={() => input.current?.click()} disabled={busy}>{file ? 'Replace file' : 'Choose file'}</Button>
          {file && <Button size="sm" variant="primary" icon={Upload} loading={busy} onClick={upload}>Upload resume</Button>}
          {file && <Button size="sm" icon={Gauge} disabled={busy} onClick={() => onScore(file)}>ATS Score</Button>}
        </div>
        <input ref={input} type="file" accept={RESUME_ACCEPT} className="sr-only" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
      </div>
    </section>
  );
}

// The API stores resume metadata (name, URL, score) only: there is no file upload endpoint.
export default function ResumesPage() {
  const { profile } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload, setData } = useAsync(async () => (await resumeService.list()).filter((r) => r.userId == null || r.userId === profile.id), [profile.id]);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [ats, setAts] = useState({ open: false, file: null });

  const openForm = (r = null) => { setEditing(r); setOpen(true); };
  const remove = async () => {
    await resumeService.remove(deleting.id);
    setData((l) => l.filter((r) => r.id !== deleting.id));
    toast.success('Resume removed.');
  };

  return (
    <>
      <PageHeader photo="/images/resumes-header.jpg" eyebrow="Documents" title="Resumes" description="Upload your resume, keep it organised and see how an ATS scores it." actions={<><Button variant="primary" icon={Gauge} onClick={() => setAts({ open: true, file: null })}>ATS Score</Button><Button icon={Plus} onClick={() => openForm()}>Add link</Button></>} />
      <UploadCard onUploaded={() => reload({ silent: true })} onScore={(file) => setAts({ open: true, file })} />

      {loading ? <SkeletonList rows={3} /> : error ? <ErrorState error={error} onRetry={reload} /> : data.length === 0 ? (
        <EmptyState icon={FileText} title="No resumes yet" description="Upload a PDF or DOCX above, or save a link to a resume you host elsewhere." action={<Button icon={Plus} onClick={() => openForm()}>Add link</Button>} />
      ) : (
        <section className="surface overflow-hidden" aria-label="Resumes">
          {data.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center gap-4 border-b border-line px-6 py-4 last:border-b-0">
              <span className="flex h-10 w-10 items-center justify-center rounded-md border border-line-3 bg-surface-3 text-fg-2"><FileText size={16} /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-fg">{r.fileName}</p>
                <p className="text-xs text-fg-3">Added {formatDate(r.uploadedAt)}{r.score != null ? ` · Score ${r.score}` : ''}</p>
              </div>
              {r.fileUrl && <a href={formatMediaUrl(r.fileUrl, 'resumes')} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1.5 text-sm text-white hover:underline">Open <ExternalLink size={13} /></a>}
              <Button size="sm" variant="ghost" aria-label={`Edit ${r.fileName}`} onClick={() => openForm(r)}><Pencil size={15} /></Button>
              <Button size="sm" variant="ghost" aria-label={`Delete ${r.fileName}`} onClick={() => setDeleting(r)}><Trash2 size={15} /></Button>
            </div>
          ))}
        </section>
      )}

      <AtsScoreDrawer open={ats.open} onClose={() => setAts((a) => ({ ...a, open: false }))} initialFile={ats.file} />
      <ResumeModal open={open} onClose={() => setOpen(false)} resume={editing} userId={profile.id} onSaved={() => reload({ silent: true })} />
      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} title="Remove this resume?" description="The saved link will be deleted. The document itself isn’t affected." confirmLabel="Remove resume" onConfirm={remove} />
    </>
  );
}
