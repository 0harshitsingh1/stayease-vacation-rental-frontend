import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  BarChart3,
  CalendarCheck2,
  IndianRupee,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import { getManagerHotelReport } from '../api/adminHotels';
import {
  addDaysToDateString,
  formatDisplayDate,
  formatInr,
  getTodayDateString,
  isValidDateString,
} from '../lib/hotelSearch';
import type { HotelReport } from '../types/admin';
import { ApiRequestError } from '../types/api';
import { Alert } from './Alert';
import { Button } from './Button';
import { Card } from './Card';
import { Input } from './Input';
import { Skeleton } from './Skeleton';

interface ManagerReportsTabProps {
  hotelId: number;
}

export function ManagerReportsTab({ hotelId }: ManagerReportsTabProps) {
  const today = getTodayDateString();
  const [startDate, setStartDate] = useState(() =>
    addDaysToDateString(today, -30),
  );
  const [endDate, setEndDate] = useState(today);
  const [appliedRange, setAppliedRange] = useState(() => ({
    startDate: addDaysToDateString(today, -30),
    endDate: today,
  }));

  const [report, setReport] = useState<HotelReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const loadReport = useCallback(
    async (
      start: string,
      end: string,
      signal?: { cancelled: boolean },
    ) => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await getManagerHotelReport(hotelId, start, end);
        if (!signal?.cancelled) {
          setReport(data);
        }
      } catch (err) {
        if (!signal?.cancelled) {
          setError(
            err instanceof ApiRequestError
              ? err.message
              : 'Failed to load hotel report.',
          );
          setReport(null);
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
    void loadReport(appliedRange.startDate, appliedRange.endDate, signal);
    return () => {
      signal.cancelled = true;
    };
  }, [appliedRange.startDate, appliedRange.endDate, loadReport]);

  function handleApply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValidDateString(startDate) || !isValidDateString(endDate)) {
      setFormError('Please select valid start and end dates.');
      return;
    }
    if (endDate < startDate) {
      setFormError('End date cannot be before start date.');
      return;
    }
    setFormError(null);
    setAppliedRange({ startDate, endDate });
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[var(--se-text)] sm:text-3xl">
          Reports
        </h2>
        <p className="mt-1 text-sm text-[var(--se-text-muted)]">
          Revenue summary for confirmed bookings. Dates filter by{' '}
          <span className="font-semibold text-[var(--se-text)]">
            booking creation date
          </span>
          .
        </p>
      </div>

      <Card padding="md">
        <form
          onSubmit={handleApply}
          className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
          noValidate
        >
          <Input
            id="report-start-date"
            label="Start date"
            type="date"
            value={startDate}
            onChange={(event) => {
              setStartDate(event.target.value);
              if (formError) setFormError(null);
            }}
          />
          <Input
            id="report-end-date"
            label="End date"
            type="date"
            value={endDate}
            min={startDate}
            onChange={(event) => {
              setEndDate(event.target.value);
              if (formError) setFormError(null);
            }}
          />
          <Button type="submit" variant="primary" disabled={isLoading}>
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
            Generate report
          </Button>
        </form>
        {formError && (
          <div className="mt-4">
            <Alert variant="error">{formError}</Alert>
          </div>
        )}
      </Card>

      {isLoading && (
        <div
          aria-busy="true"
          aria-label="Loading report"
          className="grid gap-5 sm:grid-cols-3"
        >
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
        </div>
      )}

      {!isLoading && error && (
        <Card padding="lg" className="space-y-4">
          <Alert variant="error">{error}</Alert>
          <div>
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                void loadReport(appliedRange.startDate, appliedRange.endDate)
              }
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Retry
            </Button>
          </div>
        </Card>
      )}

      {!isLoading && !error && report && (
        <div className="space-y-4">
          <div className="grid gap-5 sm:grid-cols-3">
            <Card padding="lg">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--se-brand-soft)] text-[var(--se-brand-text)]">
                <CalendarCheck2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[var(--se-text-muted)]">
                Confirmed bookings
              </p>
              <p className="font-display tabular-nums mt-1 text-3xl font-extrabold text-[var(--se-text)]">
                {report.bookingCount ?? 0}
              </p>
            </Card>

            <Card padding="lg">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                <IndianRupee className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[var(--se-text-muted)]">
                Total revenue
              </p>
              <p className="font-display tabular-nums mt-1 text-3xl font-extrabold text-[var(--se-text)]">
                {formatInr(report.totalCount ?? 0)}
              </p>
            </Card>

            <Card padding="lg">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
                <TrendingUp className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[var(--se-text-muted)]">
                Average revenue
              </p>
              <p className="font-display tabular-nums mt-1 text-3xl font-extrabold text-[var(--se-text)]">
                {formatInr(report.avgRevenue ?? 0)}
              </p>
            </Card>
          </div>

          <p className="tabular-nums text-xs text-[var(--se-text-muted)]">
            Showing bookings created between{' '}
            <span className="font-semibold text-[var(--se-text)]">
              {formatDisplayDate(appliedRange.startDate)}
            </span>{' '}
            and{' '}
            <span className="font-semibold text-[var(--se-text)]">
              {formatDisplayDate(appliedRange.endDate)}
            </span>
            .
          </p>
        </div>
      )}
    </section>
  );
}
