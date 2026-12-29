import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Clock, CreditCard, Loader2 } from 'lucide-react';
import { initiateBookingPayment } from '../api/bookings';
import { Alert } from '../components/Alert';
import { Button } from '../components/Button';
import { useToast } from '../context/useToast';
import {
  clearPendingBooking,
  getPendingBookingId,
  getPendingBookingSnapshot,
  savePendingBookingId,
} from '../lib/bookingStorage';
import { useBookingCountdown } from '../lib/bookingTimer';
import { formatInr } from '../lib/hotelSearch';
import { ApiRequestError } from '../types/api';

export function PaymentFailurePage() {
  const { showToast } = useToast();
  const [bookingId] = useState<number | null>(() => getPendingBookingId());
  const [snapshot] = useState(() => getPendingBookingSnapshot(bookingId));
  const [error, setError] = useState<string | null>(null);
  const [isRetrying, setIsRetrying] = useState(false);
  const retryInFlightRef = useRef(false);

  const { isExpired, formatted } = useBookingCountdown(
    snapshot?.booking.createdAt,
  );
  const canRetry = bookingId !== null && snapshot !== null && !isExpired;

  async function handleRetryPayment() {
    if (!canRetry || bookingId === null || retryInFlightRef.current) {
      return;
    }

    retryInFlightRef.current = true;
    setIsRetrying(true);
    setError(null);

    try {
      const { sessionUrl } = await initiateBookingPayment(bookingId);
      if (!sessionUrl) {
        throw new ApiRequestError(
          'Payment service did not return a checkout URL.',
        );
      }
      savePendingBookingId(bookingId);
      window.location.assign(sessionUrl);
    } catch (err) {
      const message =
        err instanceof ApiRequestError
          ? err.message
          : 'Unable to retry payment. Please try again.';
      setError(message);
      showToast(message, 'error');
      retryInFlightRef.current = false;
      setIsRetrying(false);
    }
  }

  const startAgainHref = snapshot?.hotelId
    ? `/hotels/${snapshot.hotelId}`
    : '/';

  return (
    <main className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-lg flex-col justify-center px-4 py-14 sm:px-6">
      <div className="rounded-[2rem] border border-[var(--se-border)] bg-[var(--se-surface)] p-8 text-center se-shadow-soft sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-300">
          <AlertTriangle className="h-8 w-8" />
        </div>

        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-red-600 dark:text-red-400">
          Incomplete checkout
        </p>
        <h1 className="font-display mt-1.5 text-3xl font-semibold text-[var(--se-text)]">
          Payment was not completed
        </h1>
        <p className="mt-2.5 text-sm leading-6 text-[var(--se-text-muted)]">
          {bookingId !== null
            ? `Payment for booking #${bookingId} was cancelled or did not go through.`
            : 'No payment was completed.'}
        </p>

        {snapshot && (
          <div className="mt-6 rounded-2xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] p-4 text-left text-sm">
            {snapshot.hotelName && (
              <p className="font-display text-base font-semibold text-[var(--se-text)]">
                {snapshot.hotelName}
                {snapshot.roomType ? ` · ${snapshot.roomType}` : ''}
              </p>
            )}
            <div className="mt-2.5 flex items-center justify-between text-[var(--se-text-muted)]">
              <span>Total amount</span>
              <span className="font-display tabular-nums text-lg font-semibold text-[var(--se-text)]">
                {formatInr(snapshot.booking.amount)}
              </span>
            </div>
            {formatted !== null && (
              <div className="mt-2 flex items-center justify-between border-t border-[var(--se-border)] pt-2">
                <span className="inline-flex items-center gap-1.5 text-[var(--se-text-muted)]">
                  <Clock className="h-3.5 w-3.5" />
                  Booking hold
                </span>
                <span
                  className={`tabular-nums font-semibold ${
                    isExpired
                      ? 'text-red-700 dark:text-red-300'
                      : 'text-[var(--se-text)]'
                  }`}
                >
                  {isExpired ? 'Expired' : `Expires in ${formatted}`}
                </span>
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="mt-4 text-left">
            <Alert variant="error">{error}</Alert>
          </div>
        )}

        {snapshot && isExpired && (
          <div className="mt-4 text-left">
            <Alert variant="info">
              This booking has expired (more than 10 minutes since creation), so
              payment cannot be retried. Please start a new booking.
            </Alert>
          </div>
        )}

        {bookingId !== null && !snapshot && (
          <div className="mt-4 text-left">
            <Alert variant="info">
              We couldn&apos;t load the original booking creation time from this
              session to confirm whether it is still active. Please start a new
              booking if needed.
            </Alert>
          </div>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {canRetry && (
            <Button
              type="button"
              variant="primary"
              size="lg"
              onClick={handleRetryPayment}
              disabled={isRetrying}
            >
              {isRetrying ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Redirecting...
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4" />
                  Retry payment
                </>
              )}
            </Button>
          )}

          <Link
            to={startAgainHref}
            onClick={() => {
              if (!canRetry) {
                clearPendingBooking();
              }
            }}
            className="btn-press rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] px-6 py-3 text-sm font-semibold text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]"
          >
            {isExpired ? 'Start again' : 'Back to property'}
          </Link>
        </div>
      </div>
    </main>
  );
}
