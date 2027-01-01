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
import { addBookingGuests, initiateBookingPayment } from '../services/bookings';
import { Alert } from '../components/common/Alert';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { ImageWithFallback } from '../components/common/ImageWithFallback';
import { useToast } from '../hooks/useToast';
import {
  clearPendingBooking,
  getPendingBookingSnapshot,
  savePendingBookingId,
  savePendingBookingSnapshot,
} from '../utils/bookingStorage';
import { useBookingCountdown } from '../utils/bookingTimer';
import { formatInr, isValidDateString } from '../utils/hotelSearch';
import { getHotelSampleKey } from '../utils/sampleImages';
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
          <Card padding="lg" className="w-full max-w-xl rounded-3xl text-center">
            <Badge variant="neutral">Session unavailable</Badge>
            <h1 className="font-modern mt-4 text-3xl font-bold tracking-[-0.025em] text-[var(--se-text)]">
              Booking session{' '}
              <span
                className="inline-block pr-1 font-normal italic text-[var(--se-brand)]"
                style={{
                  fontFamily: 'var(--font-serif-italic)',
                  fontSize: '1.16em',
                }}
              >
                not found
              </span>
            </h1>
            <p className="mt-2.5 text-sm leading-6 text-[var(--se-text-muted)]">
              We couldn&apos;t load the details for this booking. Please start a
              new reservation from a property page.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                to="/hotels/search"
                className="se-explore-search-btn font-modern btn-press inline-flex min-h-[48px] items-center rounded-full px-7 text-sm font-semibold text-white"
              >
                Explore stays
              </Link>
              <Link
                to="/"
                className="btn-press inline-flex min-h-[48px] items-center rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] px-7 text-sm font-semibold text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]"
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
      {/* Atmospheric Hero Header Band matching Explore & Destinations */}
      <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-[#121629] via-[#1b1834] to-[#0f172a] pb-14 pt-8 text-white sm:pb-16 sm:pt-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#ff4d6d]/22 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-[#7c3aed]/24 blur-3xl"
        />

        <div className="se-container relative z-10 mx-auto max-w-[1200px]">
          <div className="mb-5">
            <Link
              to={backHref}
              className="btn-press inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 text-xs font-semibold text-white/95 backdrop-blur-md transition hover:bg-white/20 sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to property
            </Link>
          </div>

          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="font-modern text-[clamp(1.9rem,4vw,3.1rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white">
                Complete your{' '}
                <span
                  className="inline-block bg-gradient-to-r from-[#ff9eb0] via-[#ffd0a6] to-[#c4b5fd] bg-clip-text pr-1.5 font-normal italic text-transparent"
                  style={{
                    fontFamily: 'var(--font-serif-italic)',
                    fontSize: '1.16em',
                  }}
                >
                  booking
                </span>
              </h1>

              <ol
                aria-label="Booking progress"
                className="mt-4 flex flex-wrap items-center gap-2 sm:gap-3"
              >
                {steps.map((step, index) => (
                  <li key={step.label} className="flex items-center gap-2">
                    <span
                      className={`font-modern flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition ${
                        step.done
                          ? 'bg-emerald-500 text-white shadow-sm'
                          : step.active
                            ? 'bg-gradient-to-r from-[#ff4d6d] to-[#7c3aed] text-white shadow-md'
                            : 'border border-white/20 bg-white/10 text-white/70'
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
                      className={`font-modern text-sm font-semibold ${
                        step.active || step.done
                          ? 'text-white'
                          : 'text-white/60'
                      }`}
                    >
                      {step.label}
                    </span>
                    {index < steps.length - 1 && (
                      <span
                        aria-hidden="true"
                        className={`h-0.5 w-6 rounded-full sm:w-10 ${
                          step.done ? 'bg-emerald-400/70' : 'bg-white/20'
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
                className={`font-modern tabular-nums inline-flex items-center gap-2.5 self-start rounded-full border px-4 py-2.5 text-sm font-semibold backdrop-blur-xl transition lg:self-auto ${
                  isExpired
                    ? 'border-red-400/50 bg-red-500/20 text-red-100'
                    : isUrgent
                      ? 'border-amber-300/60 bg-amber-500/20 text-amber-100 ring-2 ring-amber-400/30'
                      : 'border-white/22 bg-white/12 text-white'
                }`}
              >
                <Clock
                  className={`h-4 w-4 shrink-0 ${
                    isExpired
                      ? 'text-red-300'
                      : isUrgent
                        ? 'text-amber-300'
                        : 'text-[#ff9eb0]'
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
        </div>
      </section>

      <main className="se-container page-enter relative z-20 mx-auto -mt-8 max-w-[1200px] pb-14">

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
          <Card padding="lg" className="rounded-3xl shadow-[var(--se-shadow-soft)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-modern flex items-center gap-2.5 text-2xl font-bold tracking-[-0.02em] text-[var(--se-text)]">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#ff4d6d]/15 to-[#7c3aed]/15 text-[var(--se-brand)]">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </span>
                Guest details
              </h2>
              {!guestsSaved && !isExpired && (
                <button
                  type="button"
                  onClick={handleAddGuestRow}
                  disabled={isSubmitting}
                  className="btn-press inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--se-border)] bg-[var(--se-surface-soft)] px-4 text-xs font-semibold text-[var(--se-text)] transition hover:border-[var(--se-brand)]/50 hover:bg-[var(--se-brand-soft)] disabled:opacity-50"
                >
                  <Plus className="h-3.5 w-3.5 text-[var(--se-brand)]" aria-hidden="true" />
                  Add guest
                </button>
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

              <button
                type="submit"
                disabled={isSubmitting || isExpired}
                className="se-explore-search-btn font-modern btn-press mt-4 flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-full px-8 text-[15.5px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2
                      className="h-4.5 w-4.5 animate-spin"
                      aria-hidden="true"
                    />
                    {stepLabel ?? 'Processing...'}
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4.5 w-4.5" aria-hidden="true" />
                    {guestsSaved
                      ? 'Proceed to Stripe payment'
                      : 'Save guests & pay'}
                  </>
                )}
              </button>
            </form>
          </Card>

          {/* Right: Sticky Summary */}
          <aside className="lg:sticky lg:top-24">
            <Card
              padding="none"
              className="overflow-hidden rounded-3xl shadow-[var(--se-shadow-soft)]"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[var(--se-surface-soft)]">
                <ImageWithFallback
                  sampleKey={getHotelSampleKey(snapshot?.hotelId ?? booking.id)}
                  alt={snapshot?.hotelName ?? `Booking #${booking.id}`}
                  className="h-full w-full"
                  eager
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e18]/82 via-[#0b0e18]/20 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 text-white">
                  {snapshot?.hotelName && (
                    <p className="font-modern text-xl font-bold tracking-[-0.02em]">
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
                <h2 className="font-modern text-[11px] font-semibold uppercase tracking-[0.11em] text-[var(--se-text-muted)]">
                  Booking summary
                </h2>

                <dl className="mt-4 space-y-3 border-b border-[var(--se-border)] pb-4 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[var(--se-text-muted)]">Booking ID</dt>
                    <dd className="font-modern tabular-nums font-semibold text-[var(--se-text)]">
                      #{booking.id}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="flex items-center gap-1.5 text-[var(--se-text-muted)]">
                      <Calendar
                        className="h-3.5 w-3.5 text-[#7c3aed]"
                        aria-hidden="true"
                      />
                      Check-in
                    </dt>
                    <dd className="font-modern tabular-nums font-semibold text-[var(--se-text)]">
                      {formatShortDate(booking.checkInDate)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="flex items-center gap-1.5 text-[var(--se-text-muted)]">
                      <Calendar
                        className="h-3.5 w-3.5 text-[#7c3aed]"
                        aria-hidden="true"
                      />
                      Check-out
                    </dt>
                    <dd className="font-modern tabular-nums font-semibold text-[var(--se-text)]">
                      {formatShortDate(booking.checkOutDate)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-[var(--se-text-muted)]">Rooms</dt>
                    <dd className="font-modern tabular-nums font-semibold text-[var(--se-text)]">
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

                <div className="mt-4 rounded-2xl border border-[var(--se-border)] bg-[var(--se-surface-soft)]/80 p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-modern text-sm font-semibold text-[var(--se-text)]">
                      Total amount
                    </span>
                    <span className="font-modern tabular-nums text-3xl font-bold tracking-[-0.02em] text-[var(--se-text)]">
                      {formatInr(booking.amount)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--se-text-muted)]">
                    Exact total returned by the backend in INR.
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#ff4d6d]/10 via-[#7c3aed]/10 to-[#06b6d4]/10 px-4 py-3 text-xs font-medium text-[var(--se-text-muted)]">
                  <ShieldCheck
                    className="h-4 w-4 shrink-0 text-[#e11d74]"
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
