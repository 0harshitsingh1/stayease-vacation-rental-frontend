import { useCallback, useEffect, useState } from 'react';
import { CalendarCheck2, RefreshCw } from 'lucide-react';
import { getManagerHotelBookings } from '../../services/adminHotels';
import { formatInr, isValidDateString } from '../../utils/hotelSearch';
import { ApiRequestError } from '../../types/api';
import type { Booking } from '../../types/booking';
import { Alert } from '../common/Alert';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { Skeleton } from '../common/Skeleton';

interface ManagerBookingsTabProps {
  hotelId: number;
}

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
  if (Number.isNaN(parsed)) return value;
  return new Date(parsed).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function sortNewestFirst(items: Booking[]): Booking[] {
  return [...items].sort((a, b) => {
    const timeA = Date.parse(a.createdAt);
    const timeB = Date.parse(b.createdAt);
    if (!Number.isNaN(timeA) && !Number.isNaN(timeB) && timeA !== timeB) {
      return timeB - timeA;
    }
    return b.id - a.id;
  });
}

export function ManagerBookingsTab({ hotelId }: ManagerBookingsTabProps) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadBookings = useCallback(
    async (signal?: { cancelled: boolean }) => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await getManagerHotelBookings(hotelId);
        if (!signal?.cancelled) {
          setBookings(sortNewestFirst(Array.isArray(data) ? data : []));
        }
      } catch (err) {
        if (!signal?.cancelled) {
          setError(
            err instanceof ApiRequestError
              ? err.message
              : 'Failed to load hotel bookings.',
          );
        }
      } finally {
        if (!signal?.cancelled) {
          setIsLoading(false);
        }
      }
    },
    [hotelId],
  );

  useEffect(() => {
    const signal = { cancelled: false };
    void loadBookings(signal);
    return () => {
      signal.cancelled = true;
    };
  }, [loadBookings]);

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-modern text-2xl font-bold tracking-[-0.02em] text-[var(--se-text)] sm:text-3xl">
            Bookings
          </h2>
          <p className="mt-1 text-sm text-[var(--se-text-muted)]">
            All reservations for this property, sorted newest first.
          </p>
        </div>

        <Button
          type="button"
          variant="secondary"
          className="rounded-full"
          disabled={isLoading}
          onClick={() => void loadBookings()}
        >
          <RefreshCw
            className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          Refresh
        </Button>
      </div>

      {isLoading && (
        <Card padding="lg" className="rounded-3xl" aria-busy="true" aria-label="Loading bookings">
          <div className="space-y-3">
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        </Card>
      )}

      {!isLoading && error && (
        <Card padding="lg" className="space-y-4 rounded-3xl">
          <Alert variant="error">{error}</Alert>
          <div>
            <Button
              type="button"
              variant="secondary"
              className="rounded-full"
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
          className="flex flex-col items-center rounded-3xl border-dashed py-14 text-center"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ff4d6d]/15 via-[#f472b6]/15 to-[#7c3aed]/15 text-[#7c3aed] dark:text-[#c4b5fd]">
            <CalendarCheck2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="font-modern mt-3 text-xl font-bold text-[var(--se-text)]">
            No bookings yet
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-[var(--se-text-muted)]">
            When guests reserve rooms at this hotel, their bookings will appear
            here.
          </p>
        </Card>
      )}

      {!isLoading && !error && bookings.length > 0 && (
        <>
          {/* Desktop / Tablet Table */}
          <Card padding="none" className="hidden overflow-hidden rounded-3xl md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="font-modern border-b border-[var(--se-border)] bg-[var(--se-surface-soft)] text-xs font-bold uppercase tracking-wider text-[var(--se-text-muted)]">
                  <tr>
                    <th scope="col" className="px-5 py-3.5">
                      ID
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Status
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Dates
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Rooms
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Guests
                    </th>
                    <th scope="col" className="px-5 py-3.5">
                      Created
                    </th>
                    <th scope="col" className="px-5 py-3.5 text-right">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--se-border)]">
                  {bookings.map((booking) => {
                    const status = (booking.bookingStatus ?? '').toUpperCase();
                    const variant = BADGE_VARIANT_BY_STATUS[status] ?? 'neutral';
                    const guestNames = (booking.guests ?? [])
                      .map((g) => g?.name)
                      .filter(Boolean);

                    return (
                      <tr
                        key={booking.id}
                        className="transition hover:bg-[var(--se-surface-soft)]/60"
                      >
                        <td className="tabular-nums whitespace-nowrap px-5 py-4 font-semibold text-[var(--se-text)]">
                          #{booking.id}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4">
                          <Badge variant={variant}>
                            {formatStatusLabel(status || 'UNKNOWN')}
                          </Badge>
                        </td>
                        <td className="tabular-nums whitespace-nowrap px-5 py-4 text-[var(--se-text)]">
                          {formatShortDate(booking.checkInDate)} →{' '}
                          {formatShortDate(booking.checkOutDate)}
                        </td>
                        <td className="tabular-nums whitespace-nowrap px-5 py-4 text-[var(--se-text)]">
                          {booking.roomsCount}
                        </td>
                        <td className="max-w-[200px] truncate px-5 py-4 text-[var(--se-text-muted)]">
                          {guestNames.length > 0
                            ? guestNames.join(', ')
                            : 'None added'}
                        </td>
                        <td className="tabular-nums whitespace-nowrap px-5 py-4 text-xs text-[var(--se-text-muted)]">
                          {formatCreatedAt(booking.createdAt)}
                        </td>
                        <td className="tabular-nums whitespace-nowrap px-5 py-4 text-right font-semibold text-[var(--se-text)]">
                          {formatInr(booking.amount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile Card List */}
          <div className="space-y-3 md:hidden">
            {bookings.map((booking) => {
              const status = (booking.bookingStatus ?? '').toUpperCase();
              const variant = BADGE_VARIANT_BY_STATUS[status] ?? 'neutral';
              const guestNames = (booking.guests ?? [])
                .map((g) => g?.name)
                .filter(Boolean);

              return (
                <Card key={booking.id} padding="md" className="space-y-3 rounded-3xl">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-modern tabular-nums text-sm font-bold text-[var(--se-text)]">
                        Booking #{booking.id}
                      </p>
                      <p className="text-xs text-[var(--se-text-muted)]">
                        {formatCreatedAt(booking.createdAt)}
                      </p>
                    </div>
                    <Badge variant={variant}>
                      {formatStatusLabel(status || 'UNKNOWN')}
                    </Badge>
                  </div>

                  <dl className="grid grid-cols-2 gap-2 border-t border-[var(--se-border)] pt-3 text-xs">
                    <div className="col-span-2">
                      <dt className="text-[var(--se-text-muted)]">Dates</dt>
                      <dd className="tabular-nums font-semibold text-[var(--se-text)]">
                        {formatShortDate(booking.checkInDate)} →{' '}
                        {formatShortDate(booking.checkOutDate)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--se-text-muted)]">Rooms</dt>
                      <dd className="tabular-nums font-semibold text-[var(--se-text)]">
                        {booking.roomsCount}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--se-text-muted)]">Amount</dt>
                      <dd className="tabular-nums font-bold text-[var(--se-text)]">
                        {formatInr(booking.amount)}
                      </dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-[var(--se-text-muted)]">Guests</dt>
                      <dd className="font-medium text-[var(--se-text)]">
                        {guestNames.length > 0
                          ? guestNames.join(', ')
                          : 'None added'}
                      </dd>
                    </div>
                  </dl>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
