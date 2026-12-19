import { useState } from 'react';
import Modal from './Modal';
import Button from './Button';
import { errorMessage } from '../../utils/errors';

// Confirm -> run -> close. Keeps the dialog open with the error if the request fails.
export default function ConfirmDialog({ open, title, description, confirmLabel = 'Confirm', danger = true, onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const close = () => {
    if (busy) return;
    setError(null);
    onClose();
  };

  const run = async () => {
    setBusy(true);
    setError(null);
    try {
      await onConfirm();
      setBusy(false);
      onClose();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title={title}
      size="sm"
      dismissible={!busy}
      footer={
        <>
          <Button variant="ghost" onClick={close} disabled={busy}>Cancel</Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={run} loading={busy} data-autofocus>{confirmLabel}</Button>
        </>
      }
    >
      <p className="text-sm leading-relaxed text-fg-2">{description}</p>
      {error && <p className="mt-4 rounded-md border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-200" role="alert">{error}</p>}
    </Modal>
  );
}
