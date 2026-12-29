import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Calendar,
  CalendarCheck2,
  DoorOpen,
  RefreshCw,
  Users,
} from 'lucide-react';
import { cancelBooking } from '../api/bookings';
import { getMyBookings } from '../api/users';
import { Alert } from '../components/Alert';
import { Button } from '../components/Button';
import { CancelBookingModal } from '../components/CancelBookingModal';
import { useToast } from '../context/useToast';
import { formatInr } from '../lib/hotelSearch';
import { ApiRequestError } from '../types/api';
import type { MyBookingItem } from '../types/booking';

const STATUS_BADGE_STYLES: Record<string, string> = {
  CONFIRMED:
    'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:ring-emerald-800/60',
  PAYMENT_PENDING:
    'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-950/50 dark:text-amber-200 dark:ring-amber-700/60',
  GUEST_ADDED:
    'bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-950/60 dark:text-sky-200 dark:ring-sky-800/60',
  RESERVED:
    'bg-indigo-50 text-indigo-700 ring-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-200 dark:ring-indigo-800/60',
  CANCELLED:
    'bg-red-50 text-red-700 ring-red-200 dark:bg-red-950/60 dark:text-red-200 dark:ring-red-800/60',
  EXPIRED:
    'bg-[var(--se-surface-soft)] text-[var(--se-text-muted)] ring-[var(--se-border)]',
};

function formatStatusLabel(status: string): string {
  return status
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatCreatedAt(value: string): string {
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) {
    return value;
  }
  return new Date(parsed).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function sortBookingsNewestFirst(items: MyBookingItem[]): MyBookingItem[] {
  return [...items].sort((a, b) => {
    const timeA = Date.parse(a.createdAt);
    const timeB = Date.parse(b.createdAt);
    const validA = !Number.isNaN(timeA);
    const validB = !Number.isNaN(timeB);
    if (validA && validB && timeA !== timeB) {
      return timeB - timeA;
    }
    return b.id - a.id;
  });
}

function BookingCardSkeleton() {
  return (
    <div className="rounded-3xl border border-[var(--se-border)] bg-[var(--se-surface)] p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2.5">
          <div className="h-6 w-52 animate-pulse rounded bg-[var(--se-surface-soft)]" />
          <div className="h-4 w-36 animate-pulse rounded bg-[var(--se-surface-soft)]" />
        </div>
        <div className="h-7 w-28 animate-pulse rounded-full bg-[var(--se-surface-soft)]" />
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="h-12 animate-pulse rounded-2xl bg-[var(--se-surface-soft)]" />
        <div className="h-12 animate-pulse rounded-2xl bg-[var(--se-surface-soft)]" />
        <div className="h-12 animate-pulse rounded-2xl bg-[var(--se-surface-soft)]" />
      </div>
    </div>
  );
}

export function MyBookingsPage() {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState<MyBookingItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [bookingToCancel, setBookingToCancel] = useState<MyBookingItem | null>(
    null,
  );
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const cancelInFlightRef = useRef(false);

  const loadBookings = useCallback(async (signal?: { cancelled: boolean }) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getMyBookings();
      if (!signal?.cancelled) {
        setBookings(sortBookingsNewestFirst(Array.isArray(data) ? data : []));
      }
    } catch (err) {
      if (!signal?.cancelled) {
        if (err instanceof ApiRequestError) {
          setError(err.message);
        } else {
          setError('Failed to load your bookings. Please try again.');
        }
      }
    } finally {
      if (!signal?.cancelled) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const signal = { cancelled: false };
    void loadBookings(signal);
    return () => {
      signal.cancelled = true;
    };
  }, [loadBookings]);

  const counts = useMemo(() => {
    let confirmed = 0;
    let cancelled = 0;
    for (const item of bookings) {
      const status = (item.bookingStatus ?? '').toUpperCase();
      if (status === 'CONFIRMED') confirmed += 1;
      if (status === 'CANCELLED') cancelled += 1;
    }
    return { total: bookings.length, confirmed, cancelled };
  }, [bookings]);

  async function handleConfirmCancel() {
    if (!bookingToCancel || cancelInFlightRef.current) {
      return;
    }

    const targetId = bookingToCancel.id;
    cancelInFlightRef.current = true;
    setCancellingId(targetId);
    setCancelError(null);
    setNotice(null);

    try {
      await cancelBooking(targetId);
      setBookingToCancel(null);
      const message = `Booking #${targetId} has been cancelled. A refund has been requested.`;
      setNotice(message);
      showToast(message, 'success');
      await loadBookings();
    } catch (err) {
      const message =
        err instanceof ApiRequestError
          ? err.message
          : 'Unable to cancel booking. Please try again.';
      setCancelError(message);
      showToast(message, 'error');
    } finally {
      cancelInFlightRef.current = false;
      setCancellingId(null);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--se-brand)]">
            Reservations
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[var(--se-text)] sm:text-4xl">
            My Bookings
          </h1>
          <p className="mt-1.5 text-sm text-[var(--se-text-muted)]">
            Your past and upcoming stays, sorted newest first.
          </p>
        </div>

        <Button
          type="button"
          variant="secondary"
          onClick={() => void loadBookings()}
          disabled={isLoading}
        >
          <RefreshCw
            className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
          />
          Refresh
        </Button>
      </div>

      {!isLoading && !error && bookings.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2.5 text-xs font-semibold">
          <span className="rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] px-3.5 py-1.5 text-[var(--se-text)]">
            {counts.total} {counts.total === 1 ? 'booking' : 'bookings'}
          </span>
          <span className="rounded-full bg-emerald-50 px-3.5 py-1.5 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:ring-emerald-800/60">
            {counts.confirmed} confirmed
          </span>
          {counts.cancelled > 0 && (
            <span className="rounded-full bg-red-50 px-3.5 py-1.5 text-red-700 ring-1 ring-red-200 dark:bg-red-950/60 dark:text-red-200 dark:ring-red-800/60">
              {counts.cancelled} cancelled
            </span>
          )}
        </div>
      )}

      {notice && (
        <div className="mb-6">
          <Alert variant="success">{notice}</Alert>
        </div>
      )}

      {isLoading && (
        <div
          className="space-y-4"
          aria-busy="true"
          aria-label="Loading bookings"
        >
          <BookingCardSkeleton />
          <BookingCardSkeleton />
          <BookingCardSkeleton />
        </div>
      )}

      {!isLoading && error && (
        <div className="space-y-4">
          <Alert variant="error">{error}</Alert>
          <Button
            type="button"
            variant="secondary"
            onClick={() => void loadBookings()}
          >
            <RefreshCw className="h-4 w-4" />
            Retry
          </Button>
        </div>
      )}

      {!isLoading && !error && bookings.length === 0 && (
        <div className="flex flex-col items-center rounded-[2rem] border border-dashed border-[var(--se-border)] bg-[var(--se-surface)] px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--se-surface-soft)] text-[var(--se-text-muted)]">
            <CalendarCheck2 className="h-6 w-6" />
          </div>
          <h2 className="font-display mt-4 text-2xl font-semibold text-[var(--se-text)]">
            No bookings yet
          </h2>
          <p className="mt-2 max-w-md text-sm text-[var(--se-text-muted)]">
            When you reserve a stay on StayEase, your bookings will appear here
            with status tracking and receipts.
          </p>
          <Link
            to="/"
            className="btn-press mt-7 rounded-full bg-[var(--se-brand)] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[var(--se-brand-hover)]"
          >
            Explore stays
          </Link>
        </div>
      )}

      {!isLoading && !error && bookings.length > 0 && (
        <div className="space-y-5">
          {bookings.map((booking) => {
            const normalizedStatus = (
              booking.bookingStatus ?? ''
            ).toUpperCase();
            const badgeStyle =
              STATUS_BADGE_STYLES[normalizedStatus] ??
              'bg-[var(--se-surface-soft)] text-[var(--se-text)] ring-[var(--se-border)]';
            const canCancel = normalizedStatus === 'CONFIRMED';
            const guestList = booking.guests?.filter((g) => g?.name) ?? [];
            const isCancellingThis = cancellingId === booking.id;

            return (
              <article
                key={booking.id}
                className="se-card rounded-3xl p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="font-display flex items-center gap-2 text-2xl font-semibold text-[var(--se-text)]">
                        <Building2 className="h-4.5 w-4.5 text-[var(--se-brand)]" />
                        {booking.hotelName}
                      </h2>
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-0.5 text-xs font-semibold ring-1 ${badgeStyle}`}
                      >
                        {formatStatusLabel(normalizedStatus || 'UNKNOWN')}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[var(--se-text-muted)]">
                      {booking.roomType} · Booking #{booking.id}
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="font-display tabular-nums text-2xl font-semibold text-[var(--se-text)]">
                      {formatInr(booking.amount)}
                    </p>
                    <p className="text-xs text-[var(--se-text-muted)]">
                      Booked {formatCreatedAt(booking.createdAt)}
                    </p>
                  </div>
                </div>

                <dl className="mt-5 grid gap-3 border-t border-[var(--se-border)] pt-4 text-sm sm:grid-cols-3">
                  <div className="flex items-center gap-2.5 rounded-2xl bg-[var(--se-surface-soft)] px-3.5 py-2.5">
                    <Calendar className="h-4 w-4 shrink-0 text-[var(--se-brand)]" />
                    <div>
                      <dt className="text-[11px] font-medium text-[var(--se-text-muted)]">
                        Stay dates
                      </dt>
                      <dd className="font-semibold text-[var(--se-text)]">
                        {booking.checkInDate} to {booking.checkOutDate}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 rounded-2xl bg-[var(--se-surface-soft)] px-3.5 py-2.5">
                    <DoorOpen className="h-4 w-4 shrink-0 text-[var(--se-brand)]" />
                    <div>
                      <dt className="text-[11px] font-medium text-[var(--se-text-muted)]">
                        Rooms
                      </dt>
                      <dd className="font-semibold text-[var(--se-text)]">
                        {booking.roomsCount}{' '}
                        {booking.roomsCount === 1 ? 'room' : 'rooms'}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 rounded-2xl bg-[var(--se-surface-soft)] px-3.5 py-2.5">
                    <Users className="h-4 w-4 shrink-0 text-[var(--se-brand)]" />
                    <div className="min-w-0">
                      <dt className="text-[11px] font-medium text-[var(--se-text-muted)]">
                        Guests
                      </dt>
                      <dd className="truncate font-semibold text-[var(--se-text)]">
                        {guestList.length > 0
                          ? guestList.map((g) => g.name).join(', ')
                          : 'None added'}
                      </dd>
                    </div>
                  </div>
                </dl>

                {canCancel && (
                  <div className="mt-5 flex justify-end border-t border-[var(--se-border)] pt-4">
                    <button
                      type="button"
                      disabled={isCancellingThis || cancellingId !== null}
                      onClick={() => {
                        setCancelError(null);
                        setNotice(null);
                        setBookingToCancel(booking);
                      }}
                      className="btn-press rounded-full border border-red-200 bg-[var(--se-surface)] px-5 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-800/70 dark:text-red-300 dark:hover:bg-red-950/50"
                    >
                      {isCancellingThis ? 'Cancelling...' : 'Cancel booking'}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {bookingToCancel && (
        <CancelBookingModal
          booking={bookingToCancel}
          isCancelling={cancellingId === bookingToCancel.id}
          error={cancelError}
          onClose={() => {
            if (cancellingId === null) {
              setBookingToCancel(null);
              setCancelError(null);
            }
          }}
          onConfirm={() => void handleConfirmCancel()}
        />
      )}
    </main>
  );
}
