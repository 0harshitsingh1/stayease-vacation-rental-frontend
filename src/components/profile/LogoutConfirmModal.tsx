import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Loader2, LogOut, X } from 'lucide-react';
import { useDialogFocus } from '../../hooks/useDialogFocus';
import { Alert } from '../common/Alert';
import { Button } from '../common/Button';

interface LogoutConfirmModalProps {
  isLoggingOut: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
}

export function LogoutConfirmModal({
  isLoggingOut,
  error,
  onClose,
  onConfirm,
}: LogoutConfirmModalProps) {
  const dialogRef = useDialogFocus<HTMLDivElement>(
    true,
    onClose,
    !isLoggingOut,
  );
  const prefersReducedMotion = useReducedMotion();

  return createPortal(
    <motion.div
      data-lenis-prevent
      initial={prefersReducedMotion ? undefined : { opacity: 0 }}
      animate={prefersReducedMotion ? undefined : { opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-confirm-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget && !isLoggingOut) {
          onClose();
        }
      }}
    >
      <motion.div
        ref={dialogRef}
        tabIndex={-1}
        initial={
          prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 8 }
        }
        animate={
          prefersReducedMotion ? undefined : { opacity: 1, scale: 1, y: 0 }
        }
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md rounded-2xl border border-[var(--se-border)] bg-[var(--se-surface)] p-5 shadow-2xl focus:outline-none sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--se-brand-soft)] text-[var(--se-brand-text)]">
              <LogOut className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="logout-confirm-modal-title"
                className="font-display text-xl font-bold text-[var(--se-text)]"
              >
                Log out of StayEase?
              </h2>
              <p className="mt-1 text-sm text-[var(--se-text-muted)]">
                You will need to sign in again to view your bookings or manage
                your account.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isLoggingOut}
            aria-label="Close logout dialog"
            className="btn-press rounded-full p-1.5 text-[var(--se-text-muted)] transition hover:bg-[var(--se-surface-soft)] hover:text-[var(--se-text)] disabled:opacity-50"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {error && (
          <div className="mt-4">
            <Alert variant="error">{error}</Alert>
          </div>
        )}

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isLoggingOut}
            className="min-h-[44px] w-full sm:w-auto"
          >
            Stay signed in
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={onConfirm}
            disabled={isLoggingOut}
            className="min-h-[44px] w-full sm:w-auto"
          >
            {isLoggingOut ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Logging out...
              </>
            ) : (
              'Log out'
            )}
          </Button>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
