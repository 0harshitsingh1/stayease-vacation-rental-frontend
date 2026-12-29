import { useState, type FormEvent } from 'react';
import { BedDouble, Calendar, X } from 'lucide-react';
import {
  addDaysToDateString,
  DEFAULT_ROOM_COUNT,
  getTodayDateString,
  isValidDateString,
} from '../lib/hotelSearch';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { Alert } from './Alert';
import { Button } from './Button';

export interface BookingStaySelection {
  checkInDate: string;
  checkOutDate: string;
  roomsCount: number;
}

interface BookingDatesModalProps {
  title: string;
  initialValues?: Partial<BookingStaySelection>;
  submitLabel?: string;
  onClose: () => void;
  onConfirm: (selection: BookingStaySelection) => void;
}

export function BookingDatesModal({
  title,
  initialValues,
  submitLabel = 'Continue',
  onClose,
  onConfirm,
}: BookingDatesModalProps) {
  const today = getTodayDateString();
  const defaultStart =
    initialValues?.checkInDate && initialValues.checkInDate >= today
      ? initialValues.checkInDate
      : today;
  const defaultEnd =
    initialValues?.checkOutDate && initialValues.checkOutDate >= defaultStart
      ? initialValues.checkOutDate
      : addDaysToDateString(defaultStart, 1);

  const [checkInDate, setCheckInDate] = useState(defaultStart);
  const [checkOutDate, setCheckOutDate] = useState(defaultEnd);
  const [roomsCount, setRoomsCount] = useState(
    String(initialValues?.roomsCount ?? DEFAULT_ROOM_COUNT),
  );
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useDialogFocus<HTMLDivElement>(true, onClose);

  function handleCheckInChange(value: string) {
    setCheckInDate(value);
    if (value && checkOutDate && checkOutDate < value) {
      setCheckOutDate(value);
    }
    if (error) {
      setError(null);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedRooms = Number(roomsCount);

    if (!checkInDate || !isValidDateString(checkInDate)) {
      setError('Please select a valid check-in date.');
      return;
    }
    if (checkInDate < today) {
      setError('Check-in date cannot be in the past.');
      return;
    }
    if (!checkOutDate || !isValidDateString(checkOutDate)) {
      setError('Please select a valid check-out date.');
      return;
    }
    if (checkOutDate < checkInDate) {
      setError('Check-out date cannot be before the check-in date.');
      return;
    }
    if (!Number.isInteger(parsedRooms) || parsedRooms < 1) {
      setError('Rooms must be at least 1.');
      return;
    }

    setError(null);
    onConfirm({ checkInDate, checkOutDate, roomsCount: parsedRooms });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-dates-modal-title"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="toast-enter w-full max-w-md rounded-3xl border border-[var(--se-border)] bg-[var(--se-surface)] p-6 shadow-2xl focus:outline-none"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="booking-dates-modal-title"
              className="font-display text-2xl font-semibold text-[var(--se-text)]"
            >
              {title}
            </h2>
            <p className="mt-1 text-sm text-[var(--se-text-muted)]">
              Choose your stay dates and number of rooms to continue.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="btn-press rounded-full p-2 text-[var(--se-text-muted)] hover:bg-[var(--se-surface-soft)] hover:text-[var(--se-text)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4">
            <Alert variant="error">{error}</Alert>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div>
            <label
              htmlFor="modal-checkin"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--se-text-muted)]"
            >
              <Calendar className="h-3.5 w-3.5 text-[var(--se-brand)]" />
              Check-in date
            </label>
            <input
              id="modal-checkin"
              type="date"
              min={today}
              value={checkInDate}
              onChange={(event) => handleCheckInChange(event.target.value)}
              className="mt-1.5 block w-full rounded-xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] px-3.5 py-2.5 text-sm text-[var(--se-text)] transition focus:border-[var(--se-brand)] focus:bg-[var(--se-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--se-brand)]/20"
            />
          </div>

          <div>
            <label
              htmlFor="modal-checkout"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--se-text-muted)]"
            >
              <Calendar className="h-3.5 w-3.5 text-[var(--se-brand)]" />
              Check-out date
            </label>
            <input
              id="modal-checkout"
              type="date"
              min={checkInDate && checkInDate >= today ? checkInDate : today}
              value={checkOutDate}
              onChange={(event) => {
                setCheckOutDate(event.target.value);
                if (error) setError(null);
              }}
              className="mt-1.5 block w-full rounded-xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] px-3.5 py-2.5 text-sm text-[var(--se-text)] transition focus:border-[var(--se-brand)] focus:bg-[var(--se-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--se-brand)]/20"
            />
          </div>

          <div>
            <label
              htmlFor="modal-rooms"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--se-text-muted)]"
            >
              <BedDouble className="h-3.5 w-3.5 text-[var(--se-brand)]" />
              Rooms
            </label>
            <input
              id="modal-rooms"
              type="number"
              min={1}
              step={1}
              value={roomsCount}
              onChange={(event) => {
                setRoomsCount(event.target.value);
                if (error) setError(null);
              }}
              className="mt-1.5 block w-full rounded-xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] px-3.5 py-2.5 text-sm text-[var(--se-text)] transition focus:border-[var(--se-brand)] focus:bg-[var(--se-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--se-brand)]/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {submitLabel}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
