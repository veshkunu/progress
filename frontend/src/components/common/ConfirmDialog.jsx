import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';
import Spinner from './Spinner';

/**
 * Confirmation dialog for destructive actions.
 * onConfirm may be async; the confirm button shows a spinner while it runs.
 */
export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Delete',
  danger = true,
}) {
  const [busy, setBusy] = useState(false);

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={busy ? () => {} : onClose} maxWidth="max-w-sm">
      <div className="text-center">
        <div
          className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full ${
            danger ? 'bg-danger/10 text-danger' : 'bg-primary/10 text-primary'
          }`}
        >
          <AlertTriangle size={24} />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
        {message && <p className="mt-2 text-sm text-slate-500">{message}</p>}
      </div>
      <div className="mt-6 flex gap-2">
        <button onClick={onClose} disabled={busy} className="btn-ghost flex-1">
          Cancel
        </button>
        <button
          onClick={handleConfirm}
          disabled={busy}
          className={`flex-1 ${danger ? 'btn-danger' : 'btn-primary'}`}
        >
          {busy ? <Spinner /> : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
