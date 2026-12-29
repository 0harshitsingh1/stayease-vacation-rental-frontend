import { useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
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
import { Button } from '../components/Button';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { useToast } from '../context/useToast';
import {
  clearPendingBooking,
  getPendingBookingSnapshot,
  savePendingBookingId,
  savePendingBookingSnapshot,
} from '../lib/bookingStorage';
import { useBookingCountdown } from '../lib/bookingTimer';
import { formatInr } from '../lib/hotelSearch';
import { getFallbackHotelPhoto } from '../lib/stockPhotos';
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

const GANDER_OPTIONS: { value: GuestGander; label: string }[] = [
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
  { value: 'OTHER', label: 'Other' },
];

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
      <main className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-[2rem] border border-[var(--se-border)] bg-[var(--se-surface)] p-10 text-center shadow-sm">
          <h1 className="font-display text-3xl font-semibold text-[var(--se-text)]">
            Booking session not found
          </h1>
          <p className="mt-2.5 text-sm leading-6 text-[var(--se-text-muted)]">
            We couldn&apos;t load the details for this booking. Please start a
            new reservation from a property page.
          </p>
          <div className="mt-7 flex justify-center">
            <Link
              to="/"
              className="btn-press rounded-full bg-[var(--se-brand)] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[var(--se-brand-hover)]"
            >
              Back to home
            </Link>
          </div>
        </div>
      </main>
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

    for (let i = 0; i < guests.length; i += 1) {
      const entry = guests[i];
      const trimmedName = entry.name.trim();
      const parsedAge = Number(entry.age);

      if (!trimmedName) {
        setError(`Please enter a name for Guest ${i + 1}.`);
        return null;
      }
      if (!Number.isInteger(parsedAge) || parsedAge < 1 || parsedAge > 120) {
        setError(`Please enter a valid age (1–120) for Guest ${i + 1}.`);
        return null;
      }

      payload.push({
        name: trimmedName,
        gander: entry.gander,
        age: parsedAge,
      });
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
  const fallbackPhoto = getFallbackHotelPhoto(snapshot?.hotelId ?? booking.id);

  const steps = [
    { label: 'Room held', done: true, active: false },
    { label: 'Guest details', done: guestsSaved, active: !guestsSaved },
    { label: 'Payment', done: false, active: guestsSaved },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          to={backHref}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] px-4 py-2 text-sm font-medium text-[var(--se-text)] transition hover:bg-[var(--se-surface-soft)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to property
        </Link>
      </div>

      {/* Stepper + Countdown */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[var(--se-text)] sm:text-4xl">
            Complete your booking
          </h1>
          <ol className="mt-4 flex flex-wrap items-center gap-3 text-xs font-semibold">
            {steps.map((step, index) => (
              <li key={step.label} className="flex items-center gap-2">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full ${
                    step.done
                      ? 'bg-emerald-600 text-white'
                      : step.active
                        ? 'bg-[var(--se-brand)] text-white'
                        : 'bg-[var(--se-surface-soft)] text-[var(--se-text-muted)]'
                  }`}
                >
                  {step.done ? <Check className="h-3.5 w-3.5" /> : index + 1}
                </span>
                <span
                  className={
                    step.active || step.done
                      ? 'text-[var(--se-text)]'
                      : 'text-[var(--se-text-muted)]'
                  }
                >
                  {step.label}
                </span>
                {index < steps.length - 1 && (
                  <span className="h-px w-6 bg-[var(--se-border)]" />
                )}
              </li>
            ))}
          </ol>
        </div>

        {formatted !== null && (
          <div
            role="timer"
            aria-live="polite"
            className={`tabular-nums inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold shadow-xs ${
              isExpired
                ? 'border-red-300 bg-red-50 text-red-700 dark:border-red-800/60 dark:bg-red-950/60 dark:text-red-200'
                : isUrgent
                  ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-200'
                  : 'border-[var(--se-border)] bg-[var(--se-surface)] text-[var(--se-text)]'
            }`}
          >
            <Clock className="h-4 w-4" />
            {isExpired ? 'Booking expired' : `Held for ${formatted}`}
          </div>
        )}
      </div>

      {isExpired && (
        <div className="mb-8 flex flex-col gap-4 rounded-3xl border border-red-200 bg-red-50 p-6 dark:border-red-800/60 dark:bg-red-950/50 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-display text-lg font-semibold text-red-900 dark:text-red-100">
              This booking hold has expired
            </p>
            <p className="mt-1 text-sm text-red-800 dark:text-red-200">
              Bookings must be completed within 10 minutes of creation. Start
              again to reserve your room.
            </p>
          </div>
          <Button type="button" variant="danger" onClick={handleStartAgain}>
            Start again
          </Button>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-start">
        <section className="rounded-3xl border border-[var(--se-border)] bg-[var(--se-surface)] p-6 se-shadow-soft sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display flex items-center gap-2 text-2xl font-semibold text-[var(--se-text)]">
              <Users className="h-5 w-5 text-[var(--se-brand)]" />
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
                <Plus className="h-3.5 w-3.5" />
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
                Guest details are saved for this booking. Proceed below to
                complete payment with Stripe.
              </Alert>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {guests.map((guest, index) => (
              <div
                key={guest.id}
                className="rounded-2xl border border-[var(--se-border)] bg-[var(--se-surface-soft)]/70 p-4 sm:p-5"
              >
                <div className="mb-3.5 flex items-center justify-between">
                  <span className="text-sm font-semibold text-[var(--se-text)]">
                    Guest {index + 1}
                  </span>
                  {!guestsSaved && guests.length > 1 && !isExpired && (
                    <button
                      type="button"
                      onClick={() => handleRemoveGuestRow(guest.id)}
                      disabled={isSubmitting}
                      aria-label={`Remove Guest ${index + 1}`}
                      className="btn-press inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-[var(--se-text-muted)] hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/50 dark:hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  )}
                </div>

                <div className="grid gap-3.5 sm:grid-cols-[1.6fr_1fr_0.7fr]">
                  <div>
                    <label
                      htmlFor={`guest-name-${guest.id}`}
                      className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--se-text-muted)]"
                    >
                      Full name
                    </label>
                    <input
                      id={`guest-name-${guest.id}`}
                      type="text"
                      value={guest.name}
                      disabled={guestsSaved || isExpired || isSubmitting}
                      onChange={(event) =>
                        handleGuestChange(guest.id, 'name', event.target.value)
                      }
                      placeholder="Full name"
                      className="mt-1.5 block w-full rounded-xl border border-[var(--se-border)] bg-[var(--se-surface)] px-3.5 py-2.5 text-sm text-[var(--se-text)] placeholder:text-[var(--se-text-muted)]/60 transition focus:border-[var(--se-brand)] focus:outline-none focus:ring-2 focus:ring-[var(--se-brand)]/20 disabled:opacity-65"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`guest-gander-${guest.id}`}
                      className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--se-text-muted)]"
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
                      className="mt-1.5 block w-full rounded-xl border border-[var(--se-border)] bg-[var(--se-surface)] px-3.5 py-2.5 text-sm text-[var(--se-text)] transition focus:border-[var(--se-brand)] focus:outline-none focus:ring-2 focus:ring-[var(--se-brand)]/20 disabled:opacity-65"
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
                      className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--se-text-muted)]"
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
                      disabled={guestsSaved || isExpired || isSubmitting}
                      onChange={(event) =>
                        handleGuestChange(guest.id, 'age', event.target.value)
                      }
                      placeholder="28"
                      className="mt-1.5 block w-full rounded-xl border border-[var(--se-border)] bg-[var(--se-surface)] px-3.5 py-2.5 text-sm text-[var(--se-text)] placeholder:text-[var(--se-text-muted)]/60 transition focus:border-[var(--se-brand)] focus:outline-none focus:ring-2 focus:ring-[var(--se-brand)]/20 disabled:opacity-65"
                    />
                  </div>
                </div>
              </div>
            ))}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isSubmitting || isExpired}
              className="mt-3 w-full"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {stepLabel ?? 'Processing...'}
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4" />
                  {guestsSaved ? 'Proceed to Stripe payment' : 'Save guests & pay'}
                </>
              )}
            </Button>
          </form>
        </section>

        <aside className="overflow-hidden rounded-3xl border border-[var(--se-border)] bg-[var(--se-surface)] se-shadow-soft lg:sticky lg:top-24">
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-[var(--se-surface-soft)]">
            <ImageWithFallback
              src={fallbackPhoto.url}
              alt={snapshot?.hotelName ?? fallbackPhoto.alt}
              className="h-full w-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 text-white">
              {snapshot?.hotelName && (
                <p className="font-display text-xl font-semibold">
                  {snapshot.hotelName}
                </p>
              )}
              {snapshot?.roomType && (
                <p className="text-xs text-white/85">{snapshot.roomType}</p>
              )}
            </div>
          </div>

          <div className="p-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--se-text-muted)]">
              Price &amp; booking summary
            </h2>

            <dl className="mt-4 space-y-3 border-b border-[var(--se-border)] pb-4 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[var(--se-text-muted)]">Booking ID</dt>
                <dd className="font-semibold text-[var(--se-text)]">
                  #{booking.id}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-1.5 text-[var(--se-text-muted)]">
                  <Calendar className="h-3.5 w-3.5 text-[var(--se-brand)]" />
                  Check-in
                </dt>
                <dd className="font-medium text-[var(--se-text)]">
                  {booking.checkInDate}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-1.5 text-[var(--se-text-muted)]">
                  <Calendar className="h-3.5 w-3.5 text-[var(--se-brand)]" />
                  Check-out
                </dt>
                <dd className="font-medium text-[var(--se-text)]">
                  {booking.checkOutDate}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[var(--se-text-muted)]">Rooms</dt>
                <dd className="font-medium text-[var(--se-text)]">
                  {booking.roomsCount}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[var(--se-text-muted)]">Status</dt>
                <dd className="rounded-full bg-[var(--se-surface-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--se-text)]">
                  {booking.bookingStatus}
                </dd>
              </div>
            </dl>

            <div className="mt-4">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-semibold text-[var(--se-text)]">
                  Total amount
                </span>
                <span className="font-display tabular-nums text-3xl font-semibold text-[var(--se-text)]">
                  {formatInr(booking.amount)}
                </span>
              </div>
              <p className="mt-1 text-xs text-[var(--se-text-muted)]">
                Exact total returned by the server in INR.
              </p>
            </div>

            <div className="mt-5 flex items-center gap-2 rounded-2xl bg-[var(--se-surface-soft)] px-3.5 py-3 text-xs text-[var(--se-text-muted)]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--se-brand)]" />
              <span>You&apos;ll be redirected to Stripe to pay securely.</span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
