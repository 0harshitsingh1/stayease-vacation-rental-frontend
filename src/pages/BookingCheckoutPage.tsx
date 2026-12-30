import { useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  CreditCard,
  Loader2,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { addBookingGuests, initiateBookingPayment } from '../api/bookings';
import { Alert } from '../components/Alert';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { useToast } from '../context/useToast';
import {
  clearPendingBooking,
  getPendingBookingSnapshot,
  savePendingBookingId,
  savePendingBookingSnapshot,
} from '../lib/bookingStorage';
import { useBookingCountdown } from '../lib/bookingTimer';
import { formatInr, isValidDateString } from '../lib/hotelSearch';
import { getHotelSampleKey } from '../lib/sampleImages';
import { ApiRequestError } from '../types/api';
import type {
  GuestGander,
  GuestInput,
  StoredBookingSnapshot,
} from '../types/booking';

interface GuestDraft {
  id: number;
  name: string;
  gander: GuestGander;
  age: string;
}

interface GuestFieldErrors {
  name?: string;
  age?: string;
}

const GANDER_OPTIONS: { value: GuestGander; label: string }[] = [
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
  { value: 'OTHER', label: 'Other' },
];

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

export function BookingCheckoutPage() {
  const { bookingId: rawBookingId } = useParams<{ bookingId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const numericBookingId =
    rawBookingId && /^\d+$/.test(rawBookingId) ? Number(rawBookingId) : null;

  const initialSnapshot: StoredBookingSnapshot | null = (() => {
    const fromState = location.state as StoredBookingSnapshot | null;
    if (
      fromState?.booking &&
      (numericBookingId === null || fromState.booking.id === numericBookingId)
    ) {
      return fromState;
    }
    if (numericBookingId !== null) {
      return getPendingBookingSnapshot(numericBookingId);
    }
    return null;
  })();

  const [snapshot, setSnapshot] = useState<StoredBookingSnapshot | null>(
    initialSnapshot,
  );
  const booking = snapshot?.booking ?? null;

  const [guests, setGuests] = useState<GuestDraft[]>(() => {
    if (booking?.guests && booking.guests.length > 0) {
      return booking.guests.map((guest, index) => ({
        id: index + 1,
        name: guest.name,
        gander: guest.gander,
        age: String(guest.age),
      }));
    }
    return [{ id: 1, name: '', gander: 'MALE', age: '' }];
  });
  const nextGuestIdRef = useRef(guests.length + 1);
  const [guestsSaved, setGuestsSaved] = useState(
    Boolean(booking?.guests && booking.guests.length > 0),
  );
  const [fieldErrors, setFieldErrors] = useState<
    Record<number, GuestFieldErrors>
  >({});

  const [error, setError] = useState<string | null>(null);
  const [stepLabel, setStepLabel] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitInFlightRef = useRef(false);

  const { remainingMs, isExpired, formatted } = useBookingCountdown(
    booking?.createdAt,
  );
  const isUrgent =
    remainingMs !== null && remainingMs > 0 && remainingMs <= 120_000;

  if (!booking) {
    return (
      <div className="min-h-[calc(100vh-72px)] bg-[var(--se-bg)]">
        <main className="se-container flex justify-center py-16">
          <Card padding="lg" className="w-full max-w-xl text-center">
            <Badge variant="neutral">Session unavailable</Badge>
            <h1 className="font-display mt-3 text-3xl font-bold text-[var(--se-text)]">
              Booking session not found
            </h1>
            <p className="mt-2.5 text-sm leading-6 text-[var(--se-text-muted)]">
              We couldn&apos;t load the details for this booking. Please start a
              new reservation from a property page.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                to="/hotels/search"
                className="btn-press rounded-xl bg-[var(--se-brand-cta)] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[var(--se-brand-hover)]"
              >
                Explore stays
              </Link>
              <Link
                to="/"
                className="btn-press rounded-xl border border-[var(--se-border)] bg-[var(--se-surface)] px-6 py-3 text-sm font-semibold text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]"
              >
                Back to home
              </Link>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  function handleAddGuestRow() {
    const id = nextGuestIdRef.current;
    nextGuestIdRef.current += 1;
    setGuests((prev) => [...prev, { id, name: '', gander: 'MALE', age: '' }]);
  }

  function handleRemoveGuestRow(id: number) {
    setGuests((prev) =>
      prev.length > 1 ? prev.filter((g) => g.id !== id) : prev,
    );
    setFieldErrors((prev) => {
      if (!prev[id]) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }

  function handleGuestChange<K extends keyof GuestDraft>(
    id: number,
    field: K,
    value: GuestDraft[K],
  ) {
    setGuests((prev) =>
      prev.map((guest) =>
        guest.id === id ? { ...guest, [field]: value } : guest,
      ),
    );
    if (field === 'name' || field === 'age') {
      const errorKey: keyof GuestFieldErrors = field;
      setFieldErrors((prev) => {
        if (!prev[id]?.[errorKey]) return prev;
        return {
          ...prev,
          [id]: { ...prev[id], [errorKey]: undefined },
        };
      });
    }
    if (error) {
      setError(null);
    }
  }

  function handleStartAgain() {
    clearPendingBooking();
    const target = snapshot?.hotelId ? `/hotels/${snapshot.hotelId}` : '/';
    navigate(target);
  }

  function validateGuests(): GuestInput[] | null {
    const payload: GuestInput[] = [];
    const nextErrors: Record<number, GuestFieldErrors> = {};
    let hasError = false;

    for (let i = 0; i < guests.length; i += 1) {
      const entry = guests[i];
      const trimmedName = entry.name.trim();
      const parsedAge = Number(entry.age);
      const entryErrors: GuestFieldErrors = {};

      if (!trimmedName) {
        entryErrors.name = 'Enter full name';
        hasError = true;
      }
      if (
        !entry.age.trim() ||
        !Number.isInteger(parsedAge) ||
        parsedAge < 1 ||
        parsedAge > 120
      ) {
        entryErrors.age = 'Age 1–120';
        hasError = true;
      }

      if (Object.keys(entryErrors).length > 0) {
        nextErrors[entry.id] = entryErrors;
      }

      payload.push({
        name: trimmedName,
        gander: entry.gander,
        age: parsedAge,
      });
    }

    setFieldErrors(nextErrors);
    if (hasError) {
      setError('Please fix the highlighted guest details below.');
      return null;
    }

    return payload;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!booking || submitInFlightRef.current || isExpired) {
      return;
    }

    setError(null);

    let guestPayload: GuestInput[] | null = null;
    if (!guestsSaved) {
      guestPayload = validateGuests();
      if (!guestPayload) {
        return;
      }
    }

    submitInFlightRef.current = true;
    setIsSubmitting(true);

    try {
      let currentSnapshot = snapshot!;

      if (!guestsSaved && guestPayload) {
        setStepLabel('Saving guests...');
        const updatedBooking = await addBookingGuests(booking.id, guestPayload);
        currentSnapshot = {
          ...currentSnapshot,
          booking: {
            ...currentSnapshot.booking,
            ...updatedBooking,
            amount:
              typeof updatedBooking?.amount === 'number'
                ? updatedBooking.amount
                : currentSnapshot.booking.amount,
            guests: updatedBooking?.guests ?? guestPayload,
          },
        };
        setSnapshot(currentSnapshot);
        savePendingBookingSnapshot(currentSnapshot);
        setGuestsSaved(true);
        showToast('Guest details saved.', 'success');
      }

      setStepLabel('Starting payment...');
      const { sessionUrl } = await initiateBookingPayment(booking.id);
      if (!sessionUrl) {
        throw new ApiRequestError(
          'Payment service did not return a checkout URL.',
        );
      }

      // Persist booking id and snapshot in sessionStorage before redirecting out.
      savePendingBookingId(booking.id);
      savePendingBookingSnapshot(currentSnapshot);

      window.location.assign(sessionUrl);
    } catch (err) {
      const message =
        err instanceof ApiRequestError
          ? err.message
          : 'Unable to continue to payment. Please try again.';
      setError(message);
      showToast(message, 'error');
      submitInFlightRef.current = false;
      setIsSubmitting(false);
      setStepLabel(null);
    }
  }

  const backHref = snapshot?.hotelId ? `/hotels/${snapshot.hotelId}` : '/';

  const steps = [
    { label: 'Dates', done: true, active: false },
    { label: 'Guests', done: guestsSaved, active: !guestsSaved && !isExpired },
    { label: 'Payment', done: false, active: guestsSaved && !isExpired },
  ];

  return (
    <div className="min-h-[calc(100vh-72px)] bg-[var(--se-bg)]">
      <main className="se-container page-enter py-8 sm:py-10">
        <div className="mb-6">
          <Link
            to={backHref}
            className="btn-press inline-flex items-center gap-1.5 rounded-xl border border-[var(--se-border)] bg-[var(--se-surface)] px-4 py-2 text-sm font-semibold text-[var(--se-text)] shadow-[var(--se-shadow-sm)] hover:bg-[var(--se-surface-soft)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to property
          </Link>
        </div>

        {/* Header + Progress Steps (Dates -> Guests -> Payment) + Countdown */}
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-[var(--se-text)] sm:text-4xl">
              Complete your booking
            </h1>

            <ol
              aria-label="Booking progress"
              className="mt-4 flex flex-wrap items-center gap-2 sm:gap-3"
            >
              {steps.map((step, index) => (
                <li key={step.label} className="flex items-center gap-2">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition ${
                      step.done
                        ? 'bg-emerald-600 text-white'
                        : step.active
                          ? 'bg-[var(--se-brand-cta)] text-white shadow-sm'
                          : 'bg-[var(--se-surface-soft)] text-[var(--se-text-muted)] ring-1 ring-[var(--se-border)]'
                    }`}
                  >
                    {step.done ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      index + 1
                    )}
                  </span>
                  <span
                    aria-current={step.active ? 'step' : undefined}
                    className={`text-sm font-semibold ${
                      step.active || step.done
                        ? 'text-[var(--se-text)]'
                        : 'text-[var(--se-text-muted)]'
                    }`}
                  >
                    {step.label}
                  </span>
                  {index < steps.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={`h-0.5 w-6 rounded-full sm:w-10 ${
                        step.done ? 'bg-emerald-500/60' : 'bg-[var(--se-border)]'
                      }`}
                    />
                  )}
                </li>
              ))}
            </ol>
          </div>

          {formatted !== null && (
            <div
              role="timer"
              aria-live="polite"
              className={`tabular-nums inline-flex items-center gap-2.5 self-start rounded-full border px-4 py-2.5 text-sm font-semibold shadow-[var(--se-shadow-sm)] transition lg:self-auto ${
                isExpired
                  ? 'border-red-300 bg-red-50 text-red-800 dark:border-red-800/70 dark:bg-red-950/60 dark:text-red-200'
                  : isUrgent
                    ? 'border-amber-400 bg-amber-50 text-amber-900 ring-2 ring-amber-400/30 dark:border-amber-500/70 dark:bg-amber-950/60 dark:text-amber-100'
                    : 'border-[var(--se-border)] bg-[var(--se-surface)] text-[var(--se-text)]'
              }`}
            >
              <Clock
                className={`h-4 w-4 shrink-0 ${
                  isExpired
                    ? 'text-red-600 dark:text-red-300'
                    : isUrgent
                      ? 'text-amber-600 dark:text-amber-300'
                      : 'text-[var(--se-brand)]'
                }`}
                aria-hidden="true"
              />
              {isExpired ? (
                <span>Booking hold expired</span>
              ) : (
                <span>
                  {isUrgent ? 'Expiring soon: ' : 'Room held for '}
                  <strong className="font-bold">{formatted}</strong>
                </span>
              )}
            </div>
          )}
        </div>

        {/* Clear Expired State */}
        {isExpired && (
          <Card
            padding="lg"
            className="mb-8 flex flex-col gap-4 border-red-300 bg-red-50 dark:border-red-800/70 dark:bg-red-950/50 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-300"
                aria-hidden="true"
              />
              <div>
                <p className="font-display text-lg font-bold text-red-900 dark:text-red-100">
                  Your 10-minute booking hold has expired
                </p>
                <p className="mt-1 text-sm text-red-800 dark:text-red-200">
                  To protect room availability, reservations must be completed
                  within 10 minutes of creation. Please start again to reserve
                  your room.
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="danger"
              onClick={handleStartAgain}
              className="shrink-0"
            >
              Start again
            </Button>
          </Card>
        )}

        {/* Two columns on desktop (stacked on mobile) */}
        <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-start">
          {/* Left: Guest Form */}
          <Card padding="lg" className="shadow-[var(--se-shadow-soft)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display flex items-center gap-2 text-2xl font-bold text-[var(--se-text)]">
                <Users
                  className="h-5 w-5 text-[var(--se-brand)]"
                  aria-hidden="true"
                />
                Guest details
              </h2>
              {!guestsSaved && !isExpired && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleAddGuestRow}
                  disabled={isSubmitting}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add guest
                </Button>
              )}
            </div>

            {error && (
              <div className="mt-4">
                <Alert variant="error">{error}</Alert>
              </div>
            )}

            {guestsSaved && !isExpired && (
              <div className="mt-4">
                <Alert variant="success">
                  Guest details are saved for this booking. Continue below to
                  complete payment securely on Stripe.
                </Alert>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              {guests.map((guest, index) => {
                const rowError = fieldErrors[guest.id];
                const nameErrorId = `guest-name-err-${guest.id}`;
                const ageErrorId = `guest-age-err-${guest.id}`;
                return (
                  <div
                    key={guest.id}
                    className="stagger-item rounded-2xl border border-[var(--se-border)] bg-[var(--se-surface-soft)]/70 p-4 sm:p-5"
                  >
                    <div className="mb-3.5 flex items-center justify-between">
                      <span className="font-display text-sm font-bold text-[var(--se-text)]">
                        Guest {index + 1}
                      </span>
                      {!guestsSaved && guests.length > 1 && !isExpired && (
                        <button
                          type="button"
                          onClick={() => handleRemoveGuestRow(guest.id)}
                          disabled={isSubmitting}
                          aria-label={`Remove Guest ${index + 1}`}
                          className="btn-press inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-[var(--se-text-muted)] hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/50 dark:hover:text-red-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Remove
                        </button>
                      )}
                    </div>

                    <div className="grid gap-3.5 sm:grid-cols-[1.6fr_1fr_0.75fr]">
                      <div>
                        <label
                          htmlFor={`guest-name-${guest.id}`}
                          className="block text-[11px] font-bold uppercase tracking-wider text-[var(--se-text-muted)]"
                        >
                          Full name
                        </label>
                        <input
                          id={`guest-name-${guest.id}`}
                          type="text"
                          value={guest.name}
                          aria-invalid={Boolean(rowError?.name)}
                          aria-describedby={
                            rowError?.name ? nameErrorId : undefined
                          }
                          disabled={guestsSaved || isExpired || isSubmitting}
                          onChange={(event) =>
                            handleGuestChange(
                              guest.id,
                              'name',
                              event.target.value,
                            )
                          }
                          placeholder="Full name"
                          className={`mt-1.5 block min-h-[44px] w-full rounded-xl border bg-[var(--se-surface)] px-3.5 py-2.5 text-base text-[var(--se-text)] placeholder:text-[var(--se-text-muted)]/60 transition focus:outline-none focus:ring-2 disabled:opacity-65 md:text-sm ${
                            rowError?.name
                              ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                              : 'border-[var(--se-border)] focus:border-[var(--se-brand)] focus:ring-[var(--se-brand)]/20'
                          }`}
                        />
                        {rowError?.name && (
                          <p
                            id={nameErrorId}
                            role="alert"
                            className="mt-1 text-xs font-medium text-red-600 dark:text-red-400"
                          >
                            {rowError.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor={`guest-gander-${guest.id}`}
                          className="block text-[11px] font-bold uppercase tracking-wider text-[var(--se-text-muted)]"
                        >
                          Gender
                        </label>
                        <select
                          id={`guest-gander-${guest.id}`}
                          value={guest.gander}
                          disabled={guestsSaved || isExpired || isSubmitting}
                          onChange={(event) =>
                            handleGuestChange(
                              guest.id,
                              'gander',
                              event.target.value as GuestGander,
                            )
                          }
                          className="mt-1.5 block min-h-[44px] w-full rounded-xl border border-[var(--se-border)] bg-[var(--se-surface)] px-3.5 py-2.5 text-base text-[var(--se-text)] transition focus:border-[var(--se-brand)] focus:outline-none focus:ring-2 focus:ring-[var(--se-brand)]/20 disabled:opacity-65 md:text-sm"
                        >
                          {GANDER_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor={`guest-age-${guest.id}`}
                          className="block text-[11px] font-bold uppercase tracking-wider text-[var(--se-text-muted)]"
                        >
                          Age
                        </label>
                        <input
                          id={`guest-age-${guest.id}`}
                          type="number"
                          min={1}
                          max={120}
                          step={1}
                          value={guest.age}
                          aria-invalid={Boolean(rowError?.age)}
                          aria-describedby={
                            rowError?.age ? ageErrorId : undefined
                          }
                          disabled={guestsSaved || isExpired || isSubmitting}
                          onChange={(event) =>
                            handleGuestChange(
                              guest.id,
                              'age',
                              event.target.value,
                            )
                          }
                          placeholder="28"
                          className={`tabular-nums mt-1.5 block min-h-[44px] w-full rounded-xl border bg-[var(--se-surface)] px-3.5 py-2.5 text-base text-[var(--se-text)] placeholder:text-[var(--se-text-muted)]/60 transition focus:outline-none focus:ring-2 disabled:opacity-65 md:text-sm ${
                            rowError?.age
                              ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                              : 'border-[var(--se-border)] focus:border-[var(--se-brand)] focus:ring-[var(--se-brand)]/20'
                          }`}
                        />
                        {rowError?.age && (
                          <p
                            id={ageErrorId}
                            role="alert"
                            className="mt-1 text-xs font-medium text-red-600 dark:text-red-400"
                          >
                            {rowError.age}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={isSubmitting || isExpired}
                className="mt-3 w-full"
              >
                {isSubmitting ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    {stepLabel ?? 'Processing...'}
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4 w-4" aria-hidden="true" />
                    {guestsSaved
                      ? 'Proceed to Stripe payment'
                      : 'Save guests & pay'}
                  </>
                )}
              </Button>
            </form>
          </Card>

          {/* Right: Sticky Summary */}
          <aside className="lg:sticky lg:top-24">
            <Card
              padding="none"
              className="overflow-hidden shadow-[var(--se-shadow-soft)]"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[var(--se-surface-soft)]">
                <ImageWithFallback
                  sampleKey={getHotelSampleKey(snapshot?.hotelId ?? booking.id)}
                  alt={snapshot?.hotelName ?? `Booking #${booking.id}`}
                  className="h-full w-full"
                  eager
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 text-white">
                  {snapshot?.hotelName && (
                    <p className="font-display text-xl font-bold">
                      {snapshot.hotelName}
                    </p>
                  )}
                  {snapshot?.roomType && (
                    <p className="text-xs font-medium text-white/90">
                      {snapshot.roomType}
                    </p>
                  )}
                </div>
              </div>

              <div className="p-6">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--se-text-muted)]">
                  Booking summary
                </h2>

                <dl className="mt-4 space-y-3 border-b border-[var(--se-border)] pb-4 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[var(--se-text-muted)]">Booking ID</dt>
                    <dd className="tabular-nums font-semibold text-[var(--se-text)]">
                      #{booking.id}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="flex items-center gap-1.5 text-[var(--se-text-muted)]">
                      <Calendar
                        className="h-3.5 w-3.5 text-[var(--se-brand)]"
                        aria-hidden="true"
                      />
                      Check-in
                    </dt>
                    <dd className="tabular-nums font-semibold text-[var(--se-text)]">
                      {formatShortDate(booking.checkInDate)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="flex items-center gap-1.5 text-[var(--se-text-muted)]">
                      <Calendar
                        className="h-3.5 w-3.5 text-[var(--se-brand)]"
                        aria-hidden="true"
                      />
                      Check-out
                    </dt>
                    <dd className="tabular-nums font-semibold text-[var(--se-text)]">
                      {formatShortDate(booking.checkOutDate)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[var(--se-text-muted)]">Rooms</dt>
                    <dd className="tabular-nums font-semibold text-[var(--se-text)]">
                      {booking.roomsCount}{' '}
                      {booking.roomsCount === 1 ? 'room' : 'rooms'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[var(--se-text-muted)]">Status</dt>
                    <dd>
                      <Badge variant="neutral">{booking.bookingStatus}</Badge>
                    </dd>
                  </div>
                </dl>

                <div className="mt-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-[var(--se-text)]">
                      Total amount
                    </span>
                    <span className="font-display tabular-nums text-3xl font-bold text-[var(--se-text)]">
                      {formatInr(booking.amount)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--se-text-muted)]">
                    Exact total returned by the backend in INR.
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-2 rounded-xl bg-[var(--se-surface-soft)] px-3.5 py-3 text-xs text-[var(--se-text-muted)]">
                  <ShieldCheck
                    className="h-4 w-4 shrink-0 text-[var(--se-brand)]"
                    aria-hidden="true"
                  />
                  <span>You&apos;ll be redirected to Stripe to pay securely.</span>
                </div>
              </div>
            </Card>
          </aside>
        </div>
      </main>
    </div>
  );
}
