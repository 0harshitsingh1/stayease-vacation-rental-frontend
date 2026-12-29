import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Loader2, RefreshCw } from 'lucide-react';
import { getBookingStatus } from '../api/bookings';
import { Alert } from '../components/Alert';
import { Button } from '../components/Button';
import { useToast } from '../context/useToast';
import {
  clearPendingBooking,
  getPendingBookingId,
} from '../lib/bookingStorage';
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
    <main className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-lg flex-col justify-center px-4 py-14 sm:px-6">
      <div className="rounded-[2rem] border border-[var(--se-border)] bg-[var(--se-surface)] p-8 text-center se-shadow-soft sm:p-10">
        {pollState === 'missing' && (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--se-surface-soft)] text-[var(--se-text-muted)]">
              <Clock className="h-8 w-8" />
            </div>
            <h1 className="font-display mt-6 text-3xl font-semibold text-[var(--se-text)]">
              No pending booking found
            </h1>
            <p className="mt-2.5 text-sm leading-6 text-[var(--se-text-muted)]">
              We couldn&apos;t find a booking ID in this browser session to
              verify payment status.
            </p>
            <div className="mt-8 flex justify-center">
              <Link
                to="/"
                className="btn-press rounded-full bg-[var(--se-brand)] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[var(--se-brand-hover)]"
              >
                Back to home
              </Link>
            </div>
          </>
        )}

        {pollState === 'polling' && (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--se-brand-soft)] text-[var(--se-brand)]">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
            <h1 className="font-display mt-6 text-3xl font-semibold text-[var(--se-text)]">
              Confirming your stay...
            </h1>
            <p className="mt-2.5 text-sm leading-6 text-[var(--se-text-muted)]">
              Checking payment status for booking{' '}
              <span className="font-semibold text-[var(--se-text)]">
                #{bookingId}
              </span>{' '}
              <span className="tabular-nums font-semibold text-[var(--se-text)]">
                ({elapsedSeconds}s / 30s)
              </span>.
            </p>

            <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-[var(--se-surface-soft)]">
              <div
                className="h-full rounded-full bg-[var(--se-brand)] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {latestStatus && (
              <p className="mt-4 inline-flex rounded-full border border-[var(--se-border)] bg-[var(--se-surface-soft)] px-3.5 py-1 text-xs font-semibold text-[var(--se-text)]">
                Current status: {latestStatus}
              </p>
            )}
          </>
        )}

        {pollState === 'confirmed' && (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-emerald-600 dark:text-emerald-400">
              Payment verified
            </p>
            <h1 className="font-display mt-1.5 text-3xl font-semibold text-[var(--se-text)]">
              Booking confirmed!
            </h1>
            <p className="mt-2.5 text-sm leading-6 text-[var(--se-text-muted)]">
              Your reservation{' '}
              <span className="font-semibold text-[var(--se-text)]">
                #{bookingId}
              </span>{' '}
              is confirmed. We&apos;re looking forward to hosting you.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/my-bookings"
                onClick={() => clearPendingBooking()}
                className="btn-press rounded-full bg-[var(--se-brand)] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[var(--se-brand-hover)]"
              >
                View My Bookings
              </Link>
              <Link
                to="/"
                onClick={() => clearPendingBooking()}
                className="btn-press rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] px-6 py-3 text-sm font-semibold text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]"
              >
                Back to home
              </Link>
            </div>
          </>
        )}

        {pollState === 'pending' && (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300">
              <Clock className="h-8 w-8" />
            </div>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-amber-700 dark:text-amber-300">
              Still pending
            </p>
            <h1 className="font-display mt-1.5 text-3xl font-semibold text-[var(--se-text)]">
              Confirmation is taking a bit longer
            </h1>
            <p className="mt-2.5 text-sm leading-6 text-[var(--se-text-muted)]">
              Your payment for booking{' '}
              <span className="font-semibold text-[var(--se-text)]">
                #{bookingId}
              </span>{' '}
              has not been marked as <code>CONFIRMED</code> yet after 30 seconds.
              It may still be processing with Stripe.
            </p>
            {latestStatus && (
              <p className="mt-4 inline-flex rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1 text-xs font-semibold text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-200">
                Latest status: {latestStatus}
              </p>
            )}
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button
                type="button"
                variant="primary"
                size="lg"
                onClick={handleRetryCheck}
              >
                <RefreshCw className="h-4 w-4" />
                Check again
              </Button>
              <Link
                to="/my-bookings"
                className="btn-press rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] px-6 py-3 text-sm font-semibold text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]"
              >
                My Bookings
              </Link>
            </div>
          </>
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
                <RefreshCw className="h-4 w-4" />
                Retry check
              </Button>
              <Link
                to="/"
                className="btn-press rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] px-6 py-3 text-sm font-semibold text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]"
              >
                Back to home
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
