import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { Input, Textarea } from '../common/Field';
import { companyService } from '../../services/companyService';
import { useToast } from '../../context/ToastContext';
import { parseApiError } from '../../utils/errors';

const empty = { name: '', domain: '', logoUrl: '', website: '', industry: '', companySize: '', location: '', description: '' };

export default function CompanyFormModal({ open, onClose, company, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(company ? Object.fromEntries(Object.keys(empty).map((k) => [k, company[k] ?? ''])) : empty);
      setErrors({});
      setFormError(null);
    }
  }, [open, company]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const next = {};
    if (!form.name.trim()) next.name = 'Add the company name.';
    setErrors(next);
    setFormError(null);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      const trimmed = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]));
      const saved = company ? await companyService.update(company.id, trimmed) : await companyService.create(trimmed);
      toast.success(company ? 'Company updated.' : 'Company created.');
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
      title={company ? 'Edit company' : 'Create your company'}
      description={company ? undefined : 'Jobs you post are listed under your company.'}
      size="lg"
      dismissible={!busy}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button variant="primary" type="submit" form="company-form" loading={busy}>{company ? 'Save changes' : 'Create company'}</Button>
        </>
      }
    >
      <form id="company-form" onSubmit={submit} noValidate className="space-y-5">
        {formError && <p role="alert" className="rounded-md border border-red-500/20 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200">{formError}</p>}
        <Input label="Company name" value={form.name} onChange={set('name')} error={errors.name} data-autofocus />
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Domain" value={form.domain} onChange={set('domain')} error={errors.domain} placeholder="acme.com" />
          <Input label="Website" value={form.website} onChange={set('website')} error={errors.website} placeholder="https://acme.com" />
        </div>
        <Input label="Logo URL" value={form.logoUrl} onChange={set('logoUrl')} error={errors.logoUrl} placeholder="https://…/logo.png" />
        <div className="grid gap-5 sm:grid-cols-3">
          <Input label="Industry" value={form.industry} onChange={set('industry')} error={errors.industry} placeholder="Software" />
          <Input label="Company size" value={form.companySize} onChange={set('companySize')} error={errors.companySize} placeholder="51-200" />
          <Input label="Location" value={form.location} onChange={set('location')} error={errors.location} placeholder="Bengaluru" />
        </div>
        <Textarea label="Description" rows={4} value={form.description} onChange={set('description')} error={errors.description} />
      </form>
    </Modal>
  );
}
