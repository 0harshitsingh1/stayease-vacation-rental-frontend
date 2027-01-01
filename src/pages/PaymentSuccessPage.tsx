import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Loader2, RefreshCw } from 'lucide-react';
import { getBookingStatus } from '../services/bookings';
import { Alert } from '../components/common/Alert';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { useToast } from '../hooks/useToast';
import {
  clearPendingBooking,
  getPendingBookingId,
} from '../utils/bookingStorage';
import { ApiRequestError } from '../types/api';

const POLL_INTERVAL_MS = 2000;
const MAX_POLL_DURATION_MS = 30_000;

type PollState = 'polling' | 'confirmed' | 'pending' | 'error' | 'missing';

export function PaymentSuccessPage() {
  const { showToast } = useToast();
  const [bookingId] = useState<number | null>(() => getPendingBookingId());
  const [pollState, setPollState] = useState<PollState>(() =>
    bookingId !== null ? 'polling' : 'missing',
  );
  const [latestStatus, setLatestStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [pollRunId, setPollRunId] = useState(0);

  useEffect(() => {
    if (bookingId === null) {
      setPollState('missing');
      return;
    }

    const activeBookingId = bookingId;
    let isCancelled = false;
    let timeoutId: number | undefined;
    const startedAt = Date.now();

    setPollState('polling');
    setError(null);
    setElapsedSeconds(0);

    async function checkStatus() {
      if (isCancelled) {
        return;
      }

      const elapsedMs = Date.now() - startedAt;
      setElapsedSeconds(Math.min(30, Math.round(elapsedMs / 1000)));

      try {
        const { status } = await getBookingStatus(activeBookingId);
        if (isCancelled) {
          return;
        }

        setLatestStatus(status);

        if (status?.toUpperCase() === 'CONFIRMED') {
          setPollState('confirmed');
          showToast(`Booking #${activeBookingId} is confirmed!`, 'success');
          return;
        }

        const totalElapsed = Date.now() - startedAt;
        if (totalElapsed >= MAX_POLL_DURATION_MS) {
          setPollState('pending');
          return;
        }

        timeoutId = window.setTimeout(() => {
          void checkStatus();
        }, POLL_INTERVAL_MS);
      } catch (err) {
        if (isCancelled) {
          return;
        }
        const message =
          err instanceof ApiRequestError
            ? err.message
            : 'Unable to check booking status. Please try again.';
        setError(message);
        setPollState('error');
        showToast(message, 'error');
      }
    }

    void checkStatus();

    return () => {
      isCancelled = true;
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [bookingId, pollRunId, showToast]);

  function handleRetryCheck() {
    setPollRunId((run) => run + 1);
  }

  const progressPercent = Math.min(100, (elapsedSeconds / 30) * 100);

  return (
    <div className="min-h-[calc(100vh-72px)] bg-[var(--se-bg)]">
      <main className="se-container page-enter flex min-h-[calc(100vh-14rem)] flex-col items-center justify-center py-14">
        <Card
          padding="lg"
          className="w-full max-w-lg text-center shadow-[var(--se-shadow-soft)] sm:p-10"
        >
          {pollState === 'missing' && (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--se-surface-soft)] text-[var(--se-text-muted)]">
                <Clock className="h-8 w-8" aria-hidden="true" />
              </div>
              <div className="mt-5">
                <Badge variant="neutral">Session cleared</Badge>
              </div>
              <h1 className="font-display mt-3 text-3xl font-bold text-[var(--se-text)]">
                No pending booking found
              </h1>
              <p className="mt-2.5 text-sm leading-6 text-[var(--se-text-muted)]">
                We couldn&apos;t find a booking ID in this browser session to
                verify payment status. You can check your latest reservations in
                My Bookings.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link
                  to="/my-bookings"
                  className="btn-press rounded-xl bg-[var(--se-brand-cta)] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[var(--se-brand-hover)]"
                >
                  My Bookings
                </Link>
                <Link
                  to="/"
                  className="btn-press rounded-xl border border-[var(--se-border)] bg-[var(--se-surface)] px-6 py-3 text-sm font-semibold text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]"
                >
                  Back to home
                </Link>
              </div>
            </>
          )}

          {pollState === 'polling' && (
            <div role="status" aria-live="polite">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--se-brand-soft)] text-[var(--se-brand)]">
                <Loader2 className="h-8 w-8 animate-spin" aria-hidden="true" />
              </div>
              <div className="mt-5">
                <Badge variant="brand">Confirming</Badge>
              </div>
              <h1 className="font-display mt-3 text-3xl font-bold text-[var(--se-text)]">
                Confirming your stay...
              </h1>
              <p className="mt-2.5 text-sm leading-6 text-[var(--se-text-muted)]">
                Checking payment confirmation for booking{' '}
                <span className="tabular-nums font-semibold text-[var(--se-text)]">
                  #{bookingId}
                </span>{' '}
                <span className="tabular-nums font-semibold text-[var(--se-text)]">
                  ({elapsedSeconds}s / 30s)
                </span>
                .
              </p>

              <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-[var(--se-surface-soft)]">
                <div
                  className="h-full rounded-full bg-[var(--se-brand)] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              {latestStatus && (
                <div className="mt-4">
                  <Badge variant="neutral">
                    Current status: {latestStatus}
                  </Badge>
                </div>
              )}
            </div>
          )}

          {pollState === 'confirmed' && (
            <div role="status" aria-live="polite">
              <div className="se-check-ring mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800/60">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-9 w-9"
                  aria-hidden="true"
                >
                  <path d="M5 13l4 4L19 7" className="se-check-path" />
                </svg>
              </div>
              <div className="mt-5">
                <Badge variant="success">Confirmed</Badge>
              </div>
              <h1 className="font-display mt-3 text-3xl font-bold text-[var(--se-text)]">
                Booking confirmed!
              </h1>
              <p className="mt-2.5 text-sm leading-6 text-[var(--se-text-muted)]">
                Payment is verified and your reservation{' '}
                <span className="tabular-nums font-semibold text-[var(--se-text)]">
                  #{bookingId}
                </span>{' '}
                is confirmed. You can view your receipt and details anytime in
                My Bookings.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link
                  to="/my-bookings"
                  onClick={() => clearPendingBooking()}
                  className="btn-press rounded-xl bg-[var(--se-brand-cta)] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[var(--se-brand-hover)]"
                >
                  View My Bookings
                </Link>
                <Link
                  to="/"
                  onClick={() => clearPendingBooking()}
                  className="btn-press rounded-xl border border-[var(--se-border)] bg-[var(--se-surface)] px-6 py-3 text-sm font-semibold text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]"
                >
                  Back to home
                </Link>
              </div>
            </div>
          )}

          {pollState === 'pending' && (
            <div role="status" aria-live="polite">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300">
                <Clock className="h-8 w-8" aria-hidden="true" />
              </div>
              <div className="mt-5">
                <Badge variant="warning">Still pending</Badge>
              </div>
              <h1 className="font-display mt-3 text-3xl font-bold text-[var(--se-text)]">
                Confirmation is still pending
              </h1>
              <p className="mt-2.5 text-sm leading-6 text-[var(--se-text-muted)]">
                Your payment for booking{' '}
                <span className="tabular-nums font-semibold text-[var(--se-text)]">
                  #{bookingId}
                </span>{' '}
                has not been marked as <code>CONFIRMED</code> yet after 30
                seconds. It may still be processing with Stripe.
              </p>
              {latestStatus && (
                <div className="mt-4">
                  <Badge variant="warning">Latest status: {latestStatus}</Badge>
                </div>
              )}
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  onClick={handleRetryCheck}
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  Check again
                </Button>
                <Link
                  to="/my-bookings"
                  className="btn-press rounded-xl border border-[var(--se-border)] bg-[var(--se-surface)] px-6 py-3 text-sm font-semibold text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]"
                >
                  My Bookings
                </Link>
              </div>
            </div>
          )}

          {pollState === 'error' && (
            <>
              <div className="text-left">
                <Alert variant="error">
                  {error ?? 'Failed to verify booking status.'}
                </Alert>
              </div>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  onClick={handleRetryCheck}
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  Retry check
                </Button>
                <Link
                  to="/my-bookings"
                  className="btn-press rounded-xl border border-[var(--se-border)] bg-[var(--se-surface)] px-6 py-3 text-sm font-semibold text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]"
                >
                  My Bookings
                </Link>
              </div>
            </>
          )}
        </Card>
      </main>
    </div>
  );
}
