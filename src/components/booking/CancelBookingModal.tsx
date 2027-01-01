import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, Loader2, X } from 'lucide-react';
import { formatDisplayDate, formatInr } from '../../utils/hotelSearch';
import { useDialogFocus } from '../../hooks/useDialogFocus';
import type { MyBookingItem } from '../../types/booking';
import { Alert } from '../common/Alert';
import { Button } from '../common/Button';

interface CancelBookingModalProps {
  booking: MyBookingItem;
  isCancelling: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
}

export function CancelBookingModal({
  booking,
  isCancelling,
  error,
  onClose,
  onConfirm,
}: CancelBookingModalProps) {
  const dialogRef = useDialogFocus<HTMLDivElement>(
    true,
    onClose,
    !isCancelling,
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
      aria-labelledby="cancel-booking-modal-title"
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
        className="w-full max-w-md rounded-2xl border border-[var(--se-border)] bg-[var(--se-surface)] p-6 shadow-2xl focus:outline-none"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-300">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="cancel-booking-modal-title"
                className="font-display text-xl font-bold text-[var(--se-text)]"
              >
                Cancel booking #{booking.id}?
              </h2>
              <p className="mt-1 text-sm text-[var(--se-text-muted)]">
                {booking.hotelName} · {booking.roomType}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isCancelling}
            aria-label="Close modal"
            className="btn-press rounded-full p-1.5 text-[var(--se-text-muted)] hover:bg-[var(--se-surface-soft)] hover:text-[var(--se-text)] disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 rounded-2xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] p-4 text-sm text-[var(--se-text-muted)]">
          <p>
            Cancelling this confirmed reservation for{' '}
            <span className="font-semibold text-[var(--se-text)]">
              {formatDisplayDate(booking.checkInDate)} →{' '}
              {formatDisplayDate(booking.checkOutDate)}
            </span>{' '}
            ({formatInr(booking.amount)}) cannot be undone.
          </p>
          <p className="mt-2 font-semibold text-[var(--se-text)]">
            A refund will be requested once the cancellation completes.
          </p>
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
            disabled={isCancelling}
          >
            Keep booking
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={onConfirm}
            disabled={isCancelling}
          >
            {isCancelling ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Cancelling...
              </>
            ) : (
              'Confirm cancel'
            )}
          </Button>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
