import { useEffect, useState, type FormEvent } from 'react';
import { BedDouble, Calendar, MapPin, Search } from 'lucide-react';
import {
  addDaysToDateString,
  DEFAULT_ROOM_COUNT,
  getTodayDateString,
  validateHotelSearch,
  type HotelSearchValidationInput,
} from '../lib/hotelSearch';
import { Alert } from './Alert';
import { Button } from './Button';

interface HotelSearchFormProps {
  initialValues?: Partial<HotelSearchValidationInput>;
  onSearch: (values: HotelSearchValidationInput) => void;
  variant?: 'hero' | 'compact';
  submitLabel?: string;
}

export function HotelSearchForm({
  initialValues,
  onSearch,
  variant = 'hero',
  submitLabel = 'Search',
}: HotelSearchFormProps) {
  const today = getTodayDateString();
  const defaultStart = initialValues?.startDate ?? today;
  const defaultEnd =
    initialValues?.endDate ?? addDaysToDateString(defaultStart, 1);

  const [city, setCity] = useState(initialValues?.city ?? '');
  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(defaultEnd);
  const [roomCount, setRoomCount] = useState(
    String(initialValues?.roomCount ?? DEFAULT_ROOM_COUNT),
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialValues?.city !== undefined) {
      setCity(initialValues.city);
    }
    if (initialValues?.startDate !== undefined) {
      setStartDate(initialValues.startDate);
    }
    if (initialValues?.endDate !== undefined) {
      setEndDate(initialValues.endDate);
    }
    if (initialValues?.roomCount !== undefined) {
      setRoomCount(String(initialValues.roomCount));
    }
    setError(null);
  }, [
    initialValues?.city,
    initialValues?.startDate,
    initialValues?.endDate,
    initialValues?.roomCount,
  ]);

  function handleStartDateChange(value: string) {
    setStartDate(value);
    if (value && endDate && endDate < value) {
      setEndDate(value);
    }
    if (error) {
      setError(null);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedRoomCount = Number(roomCount);

    const validationError = validateHotelSearch({
      city,
      startDate,
      endDate,
      roomCount: parsedRoomCount,
    });

    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    onSearch({
      city: city.trim(),
      startDate,
      endDate,
      roomCount: parsedRoomCount,
    });
  }

  const isCompact = variant === 'compact';

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full">
      <div
        className={`se-glass grid gap-2 rounded-3xl border border-[var(--se-border)] bg-[var(--se-surface)]/95 backdrop-blur-md ${
          isCompact
            ? 'p-3 lg:grid-cols-[1.5fr_1fr_1fr_0.75fr_auto] lg:items-center'
            : 'p-4 sm:p-5 lg:grid-cols-[1.6fr_1fr_1fr_0.75fr_auto] lg:items-center lg:rounded-full lg:py-2.5 lg:pl-3 lg:pr-2.5'
        }`}
      >
        <div className="rounded-2xl px-3 py-1.5 transition focus-within:bg-[var(--se-surface-soft)]/70 focus-within:ring-2 focus-within:ring-[var(--se-brand)]/30 lg:rounded-l-full lg:border-r lg:border-[var(--se-border)] lg:pr-4">
          <label
            htmlFor={`search-city-${variant}`}
            className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--se-text-muted)]"
          >
            <MapPin className="h-3.5 w-3.5 text-[var(--se-brand)]" aria-hidden="true" />
            Location
          </label>
          <input
            id={`search-city-${variant}`}
            type="text"
            value={city}
            onChange={(event) => {
              setCity(event.target.value);
              if (error) setError(null);
            }}
            placeholder="Where to? (e.g. Goa, Jaipur)"
            className="mt-1 block w-full rounded-lg bg-transparent py-0.5 text-sm font-medium text-[var(--se-text)] placeholder:font-normal placeholder:text-[var(--se-text-muted)]/75 focus:outline-none"
          />
        </div>

        <div className="rounded-2xl px-3 py-1.5 transition focus-within:bg-[var(--se-surface-soft)]/70 focus-within:ring-2 focus-within:ring-[var(--se-brand)]/30 lg:border-r lg:border-[var(--se-border)] lg:px-4">
          <label
            htmlFor={`search-start-${variant}`}
            className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--se-text-muted)]"
          >
            <Calendar className="h-3.5 w-3.5 text-[var(--se-brand)]" aria-hidden="true" />
            Check-in
          </label>
          <input
            id={`search-start-${variant}`}
            type="date"
            min={today}
            value={startDate}
            onChange={(event) => handleStartDateChange(event.target.value)}
            className="tabular-nums mt-1 block w-full rounded-lg bg-transparent py-0.5 text-sm font-medium text-[var(--se-text)] focus:outline-none"
          />
        </div>

        <div className="rounded-2xl px-3 py-1.5 transition focus-within:bg-[var(--se-surface-soft)]/70 focus-within:ring-2 focus-within:ring-[var(--se-brand)]/30 lg:border-r lg:border-[var(--se-border)] lg:px-4">
          <label
            htmlFor={`search-end-${variant}`}
            className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--se-text-muted)]"
          >
            <Calendar className="h-3.5 w-3.5 text-[var(--se-brand)]" aria-hidden="true" />
            Check-out
          </label>
          <input
            id={`search-end-${variant}`}
            type="date"
            min={startDate && startDate >= today ? startDate : today}
            value={endDate}
            onChange={(event) => {
              setEndDate(event.target.value);
              if (error) setError(null);
            }}
            className="tabular-nums mt-1 block w-full rounded-lg bg-transparent py-0.5 text-sm font-medium text-[var(--se-text)] focus:outline-none"
          />
        </div>

        <div className="rounded-2xl px-3 py-1.5 transition focus-within:bg-[var(--se-surface-soft)]/70 focus-within:ring-2 focus-within:ring-[var(--se-brand)]/30 lg:px-4">
          <label
            htmlFor={`search-rooms-${variant}`}
            className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--se-text-muted)]"
          >
            <BedDouble className="h-3.5 w-3.5 text-[var(--se-brand)]" aria-hidden="true" />
            Rooms
          </label>
          <input
            id={`search-rooms-${variant}`}
            type="number"
            min={1}
            step={1}
            value={roomCount}
            onChange={(event) => {
              setRoomCount(event.target.value);
              if (error) setError(null);
            }}
            className="tabular-nums mt-1 block w-full rounded-lg bg-transparent py-0.5 text-sm font-medium text-[var(--se-text)] focus:outline-none"
          />
        </div>

        <Button
          type="submit"
          size="lg"
          className={isCompact ? 'h-11 px-5' : 'h-12 w-full px-7 lg:w-auto'}
        >
          <Search className="h-4 w-4" />
          <span>{submitLabel}</span>
        </Button>
      </div>

      {error && (
        <div className="mt-3">
          <Alert variant="error">{error}</Alert>
        </div>
      )}
    </form>
  );
}
