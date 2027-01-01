import { AlertTriangle, Loader2, X } from 'lucide-react';
import { useDialogFocus } from '../../hooks/useDialogFocus';
import { Alert } from './Alert';
import { Button } from './Button';

interface ConfirmDeleteModalProps {
  title: string;
  description: string;
  confirmLabel?: string;
  isDeleting: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
}

export function ConfirmDeleteModal({
  title,
  description,
  confirmLabel = 'Delete',
  isDeleting,
  error,
  onClose,
  onConfirm,
}: ConfirmDeleteModalProps) {
  const dialogRef = useDialogFocus<HTMLDivElement>(true, onClose, !isDeleting);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-modal-title"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="toast-enter w-full max-w-md rounded-2xl border border-[var(--se-border)] bg-[var(--se-surface)] p-6 shadow-2xl focus:outline-none"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-300">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="confirm-delete-modal-title"
                className="font-display text-xl font-bold text-[var(--se-text)]"
              >
                {title}
              </h2>
              <p className="mt-1.5 text-sm leading-6 text-[var(--se-text-muted)]">
                {description}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            aria-label="Close modal"
            className="btn-press rounded-full p-1.5 text-[var(--se-text-muted)] hover:bg-[var(--se-surface-soft)] hover:text-[var(--se-text)] disabled:opacity-50"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {error && (
          <div className="mt-4">
            <Alert variant="error">{error}</Alert>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Deleting...
              </>
            ) : (
              confirmLabel
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
