import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Calendar,
  CalendarCheck2,
  DoorOpen,
  ReceiptText,
  RefreshCw,
  Users,
} from 'lucide-react';
import { cancelBooking } from '../services/bookings';
import { getMyBookings } from '../services/users';
import { Alert } from '../components/common/Alert';
import { Badge } from '../components/common/Badge';
import { BookingBillModal } from '../components/booking/BookingBillModal';
import { Button } from '../components/common/Button';
import { CancelBookingModal } from '../components/booking/CancelBookingModal';
import { Card } from '../components/common/Card';
import { Skeleton } from '../components/common/Skeleton';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { formatInr, isValidDateString } from '../utils/hotelSearch';
import { ApiRequestError } from '../types/api';
import type { MyBookingItem } from '../types/booking';

type BookingTab = 'all' | 'confirmed' | 'pending' | 'cancelled';

const PENDING_STATUSES = new Set([
  'RESERVED',
  'GUEST_ADDED',
  'PAYMENT_PENDING',
]);
const CANCELLED_STATUSES = new Set(['CANCELLED', 'EXPIRED']);

const BADGE_VARIANT_BY_STATUS: Record<
  string,
  'success' | 'warning' | 'danger' | 'neutral' | 'brand'
> = {
  CONFIRMED: 'success',
  PAYMENT_PENDING: 'warning',
  GUEST_ADDED: 'brand',
  RESERVED: 'brand',
  CANCELLED: 'danger',
  EXPIRED: 'neutral',
};

const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function formatShortDate(dateStr: string): string {
  if (!isValidDateString(dateStr)) return dateStr;
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return `${WEEKDAYS_SHORT[date.getDay()]}, ${d} ${MONTHS_SHORT[date.getMonth()]}`;
}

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

function matchesTab(status: string, tab: BookingTab): boolean {
  const upper = status.toUpperCase();
  if (tab === 'all') return true;
  if (tab === 'confirmed') return upper === 'CONFIRMED';
  if (tab === 'pending') return PENDING_STATUSES.has(upper);
  return CANCELLED_STATUSES.has(upper);
}

function BookingCardSkeleton() {
  return (
    <Card padding="lg">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2.5">
          <Skeleton className="h-6 w-56" />
          <Skeleton className="h-4 w-40" />
        </div>
        <Skeleton className="h-7 w-24 rounded-full" />
      </div>
      <div className="mt-5 grid gap-3 border-t border-[var(--se-border)] pt-4 sm:grid-cols-3">
        <Skeleton className="h-14 rounded-xl" />
        <Skeleton className="h-14 rounded-xl" />
        <Skeleton className="h-14 rounded-xl" />
      </div>
    </Card>
  );
}

export function MyBookingsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [bookings, setBookings] = useState<MyBookingItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<BookingTab>('all');

  const [bookingToCancel, setBookingToCancel] = useState<MyBookingItem | null>(
    null,
  );
  const [selectedBillBooking, setSelectedBillBooking] =
    useState<MyBookingItem | null>(null);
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
    let pending = 0;
    let cancelled = 0;
    for (const item of bookings) {
      const status = (item.bookingStatus ?? '').toUpperCase();
      if (status === 'CONFIRMED') confirmed += 1;
      else if (PENDING_STATUSES.has(status)) pending += 1;
      else if (CANCELLED_STATUSES.has(status)) cancelled += 1;
    }
    return {
      all: bookings.length,
      confirmed,
      pending,
      cancelled,
    };
  }, [bookings]);

  const filteredBookings = useMemo(
    () =>
      bookings.filter((item) =>
        matchesTab(item.bookingStatus ?? '', activeTab),
      ),
    [bookings, activeTab],
  );

  const tabs: { id: BookingTab; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'confirmed', label: 'Confirmed', count: counts.confirmed },
    { id: 'pending', label: 'Pending', count: counts.pending },
    { id: 'cancelled', label: 'Cancelled', count: counts.cancelled },
  ];

  async function handleConfirmCancel() {
    if (!bookingToCancel || cancelInFlightRef.current) {
      return;
    }

    const targetId = bookingToCancel.id;
    cancelInFlightRef.current = true;
    setCancellingId(targetId);
    setCancelError(null);

    try {
      await cancelBooking(targetId);
      setBookingToCancel(null);
      showToast(
        `Booking #${targetId} cancelled. A refund has been requested.`,
        'success',
      );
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
    <div className="min-h-[calc(100vh-72px)] bg-[var(--se-bg)]">
      {/* Atmospheric Hero Header Band matching Explore & Destinations */}
      <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-[#121629] via-[#1b1834] to-[#0f172a] py-10 text-white sm:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#ff4d6d]/22 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-[#7c3aed]/24 blur-3xl"
        />

        <div className="se-container relative z-10 mx-auto flex max-w-[1200px] flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-modern text-[clamp(1.9rem,4vw,3.1rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white">
              My{' '}
              <span
                className="inline-block bg-gradient-to-r from-[#ff9eb0] via-[#ffd0a6] to-[#c4b5fd] bg-clip-text pr-1.5 font-normal italic text-transparent"
                style={{
                  fontFamily: 'var(--font-serif-italic)',
                  fontSize: '1.16em',
                }}
              >
                bookings
              </span>
            </h1>
            <p className="mt-1.5 text-sm text-white/80">
              Track stays, download bills, and manage reservations — newest first.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadBookings()}
            disabled={isLoading}
            className="btn-press inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/22 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            Refresh
          </button>
        </div>
      </section>

      <main className="se-container page-enter mx-auto max-w-[1200px] py-8 sm:py-10">
        {/* All 4 filter tabs with gradient sliding indicator (all visible at 375px) */}
        {!isLoading && !error && bookings.length > 0 && (
          <div
            role="tablist"
            aria-label="Filter bookings by status"
            className="relative mb-6 grid grid-cols-4 rounded-2xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] p-1 sm:inline-grid sm:w-auto sm:min-w-[450px] sm:rounded-full"
          >
            <span
              aria-hidden="true"
              style={{
                transform: `translateX(${Math.max(0, tabs.findIndex((t) => t.id === activeTab)) * 100}%)`,
              }}
              className="pointer-events-none absolute bottom-1 left-1 top-1 w-[calc(25%-2px)] rounded-xl bg-gradient-to-r from-[#ff4d6d] to-[#7c3aed] shadow-md transition-transform duration-200 ease-out sm:rounded-full"
            />
            {tabs.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`font-modern relative z-10 inline-flex min-h-[44px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-1.5 text-[11px] font-semibold transition-colors duration-200 sm:flex-row sm:gap-1.5 sm:rounded-full sm:px-4 sm:py-2 sm:text-sm ${
                    isSelected
                      ? 'text-white'
                      : 'text-[var(--se-text)] hover:text-[var(--se-brand-text)]'
                  }`}
                >
                  <span className="truncate">{tab.label}</span>
                  <span
                    className={`tabular-nums text-[10px] font-bold sm:rounded-full sm:px-1.5 sm:py-0.5 sm:text-xs ${
                      isSelected
                        ? 'text-white/95 sm:bg-white/22'
                        : 'text-[var(--se-text-muted)] sm:bg-[var(--se-surface)]/80'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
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
          <Card padding="lg" className="space-y-4">
            <Alert variant="error">{error}</Alert>
            <div>
              <Button
                type="button"
                variant="secondary"
                onClick={() => void loadBookings()}
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Retry
              </Button>
            </div>
          </Card>
        )}

        {!isLoading && !error && bookings.length === 0 && (
          <Card
            padding="lg"
            className="flex flex-col items-center border-dashed py-16 text-center"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--se-brand-soft)] text-[var(--se-brand-text)]">
              <CalendarCheck2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="font-display mt-4 text-2xl font-bold text-[var(--se-text)]">
              No bookings yet
            </h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-[var(--se-text-muted)]">
              When you reserve a stay on StayEase, your bookings will appear
              here with live status tracking and cancellation options.
            </p>
            <Link
              to="/hotels/search"
              className="se-explore-search-btn font-modern btn-press mt-7 inline-flex min-h-[48px] items-center rounded-full px-7 text-sm font-semibold text-white"
            >
              Explore stays
            </Link>
          </Card>
        )}

        {!isLoading &&
          !error &&
          bookings.length > 0 &&
          filteredBookings.length === 0 && (
            <Card
              padding="lg"
              className="flex flex-col items-center border-dashed py-14 text-center"
            >
              <h2 className="font-display text-xl font-bold text-[var(--se-text)]">
                No {activeTab} bookings
              </h2>
              <p className="mt-2 max-w-md text-sm text-[var(--se-text-muted)]">
                {activeTab === 'pending'
                  ? 'No bookings are currently reserved, awaiting guests, or pending payment.'
                  : activeTab === 'cancelled'
                    ? 'You have no cancelled or expired bookings.'
                    : 'You have no confirmed bookings yet.'}
              </p>
              <Button
                type="button"
                variant="secondary"
                className="mt-5"
                onClick={() => setActiveTab('all')}
              >
                Show all bookings
              </Button>
            </Card>
          )}

        {!isLoading && !error && filteredBookings.length > 0 && (
          <div key={activeTab} role="tabpanel" className="se-tab-panel space-y-5">
            {filteredBookings.map((booking, index) => {
              const normalizedStatus = (
                booking.bookingStatus ?? ''
              ).toUpperCase();
              const badgeVariant =
                BADGE_VARIANT_BY_STATUS[normalizedStatus] ?? 'neutral';
              const canCancel = normalizedStatus === 'CONFIRMED';
              const guestList = booking.guests?.filter((g) => g?.name) ?? [];
              const isCancellingThis = cancellingId === booking.id;

              return (
                <div
                  key={booking.id}
                  className="stagger-item"
                  style={{
                    animationDelay: `${Math.min(index * 35, 220)}ms`,
                  }}
                >
                  <Card padding="md" className="rounded-2xl transition hover:border-[var(--se-brand)]/40">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-modern flex items-center gap-2 text-lg font-bold tracking-[-0.02em] text-[var(--se-text)] sm:text-xl">
                            <Building2
                              className="h-4.5 w-4.5 shrink-0 text-[#e11d74]"
                              aria-hidden="true"
                            />
                            <span className="wrap-anywhere">
                              {booking.hotelName}
                            </span>
                          </h2>
                          <Badge variant={badgeVariant}>
                            {formatStatusLabel(normalizedStatus || 'UNKNOWN')}
                          </Badge>
                        </div>
                        <p className="tabular-nums mt-0.5 text-xs text-[var(--se-text-muted)] sm:text-sm">
                          {booking.roomType} · #{booking.id} · Booked{' '}
                          {formatCreatedAt(booking.createdAt)}
                        </p>
                      </div>

                      <p className="font-modern tabular-nums text-xl font-bold tracking-[-0.02em] text-[var(--se-text)]">
                        {formatInr(booking.amount)}
                      </p>
                    </div>

                    <dl className="mt-3 flex flex-col gap-1.5 border-t border-[var(--se-border)] pt-3 text-sm sm:flex-row sm:flex-wrap sm:gap-x-5 sm:gap-y-1.5">
                      <div className="flex items-center gap-1.5 text-[var(--se-text)]">
                        <Calendar
                          className="h-3.5 w-3.5 shrink-0 text-[#7c3aed]"
                          aria-hidden="true"
                        />
                        <dt className="sr-only">Stay dates</dt>
                        <dd className="font-modern tabular-nums text-[13.5px] font-medium">
                          {formatShortDate(booking.checkInDate)} →{' '}
                          {formatShortDate(booking.checkOutDate)}
                        </dd>
                      </div>

                      <div className="flex items-center gap-1.5 text-[var(--se-text)]">
                        <DoorOpen
                          className="h-3.5 w-3.5 shrink-0 text-[#0891b2]"
                          aria-hidden="true"
                        />
                        <dt className="sr-only">Rooms</dt>
                        <dd className="font-modern tabular-nums text-[13.5px] font-medium">
                          {booking.roomsCount}{' '}
                          {booking.roomsCount === 1 ? 'room' : 'rooms'}
                        </dd>
                      </div>

                      <div className="flex min-w-0 items-center gap-1.5 text-[var(--se-text-muted)]">
                        <Users
                          className="h-3.5 w-3.5 shrink-0 text-[#e11d74]"
                          aria-hidden="true"
                        />
                        <dt className="sr-only">Guests</dt>
                        <dd className="truncate">
                          {guestList.length > 0
                            ? guestList.map((g) => g.name).join(', ')
                            : 'No guests listed'}
                        </dd>
                      </div>
                    </dl>

                    <div
                      className={`mt-4 border-t border-[var(--se-border)] pt-3 ${
                        canCancel
                          ? 'grid grid-cols-2 gap-2 sm:flex sm:items-center sm:justify-end'
                          : 'flex justify-end'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedBillBooking(booking)}
                        className="font-modern btn-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] px-5 py-2 text-sm font-semibold text-[var(--se-text)] transition hover:border-[var(--se-brand)]/45 hover:bg-[var(--se-brand-soft)]"
                      >
                        <ReceiptText
                          className="h-4 w-4 text-[#e11d74]"
                          aria-hidden="true"
                        />
                        View bill
                      </button>

                      {canCancel && (
                        <button
                          type="button"
                          disabled={isCancellingThis || cancellingId !== null}
                          onClick={() => {
                            setCancelError(null);
                            setBookingToCancel(booking);
                          }}
                          className="font-modern btn-press inline-flex min-h-[44px] items-center justify-center rounded-full px-5 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 dark:text-red-300 dark:hover:bg-red-950/40"
                        >
                          {isCancellingThis ? 'Cancelling...' : 'Cancel booking'}
                        </button>
                      )}
                    </div>
                  </Card>
                </div>
              );
            })}
          </div>
        )}

        {selectedBillBooking && (
          <BookingBillModal
            booking={selectedBillBooking}
            customer={
              user ? { name: user.name, email: user.email } : null
            }
            onClose={() => setSelectedBillBooking(null)}
          />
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
    </div>
  );
}
