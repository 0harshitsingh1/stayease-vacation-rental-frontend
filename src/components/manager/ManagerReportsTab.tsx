import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  BarChart3,
  CalendarCheck2,
  IndianRupee,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import { getManagerHotelReport } from '../../services/adminHotels';
import {
  addDaysToDateString,
  formatDisplayDate,
  formatInr,
  getTodayDateString,
  isValidDateString,
} from '../../utils/hotelSearch';
import type { HotelReport } from '../../types/admin';
import { ApiRequestError } from '../../types/api';
import { Alert } from '../common/Alert';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { Input } from '../common/Input';
import { Skeleton } from '../common/Skeleton';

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
        <h2 className="font-modern text-2xl font-bold tracking-[-0.02em] text-[var(--se-text)] sm:text-3xl">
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

      <Card padding="md" className="rounded-3xl">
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
          <button
            type="submit"
            disabled={isLoading}
            className="se-explore-search-btn font-modern btn-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold text-white shadow-md disabled:opacity-60"
          >
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
            Generate report
          </button>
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
          <Skeleton className="h-36 rounded-3xl" />
          <Skeleton className="h-36 rounded-3xl" />
          <Skeleton className="h-36 rounded-3xl" />
        </div>
      )}

      {!isLoading && error && (
        <Card padding="lg" className="space-y-4 rounded-3xl">
          <Alert variant="error">{error}</Alert>
          <div>
            <Button
              type="button"
              variant="secondary"
              className="rounded-full"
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
            <Card padding="lg" className="rounded-3xl transition hover:border-[var(--se-brand)]/40">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-[#7c3aed] dark:bg-violet-950/50 dark:text-[#c4b5fd]">
                <CalendarCheck2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="font-modern mt-4 text-xs font-bold uppercase tracking-wider text-[var(--se-text-muted)]">
                Confirmed bookings
              </p>
              <p className="font-modern tabular-nums mt-1 text-3xl font-bold tracking-[-0.02em] text-[var(--se-text)]">
                {report.bookingCount ?? 0}
              </p>
            </Card>

            <Card padding="lg" className="rounded-3xl transition hover:border-[var(--se-brand)]/40">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-[#e11d74] dark:bg-rose-950/50 dark:text-[#ff9eb0]">
                <IndianRupee className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="font-modern mt-4 text-xs font-bold uppercase tracking-wider text-[var(--se-text-muted)]">
                Total revenue
              </p>
              <p className="font-modern tabular-nums mt-1 text-3xl font-bold tracking-[-0.02em] text-[var(--se-text)]">
                {formatInr(report.totalCount ?? 0)}
              </p>
            </Card>

            <Card padding="lg" className="rounded-3xl transition hover:border-[var(--se-brand)]/40">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-50 text-[#0891b2] dark:bg-cyan-950/50 dark:text-[#67e8f9]">
                <TrendingUp className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="font-modern mt-4 text-xs font-bold uppercase tracking-wider text-[var(--se-text-muted)]">
                Average revenue
              </p>
              <p className="font-modern tabular-nums mt-1 text-3xl font-bold tracking-[-0.02em] text-[var(--se-text)]">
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
