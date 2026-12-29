import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { getTodayDateString, isValidDateString } from '../lib/hotelSearch';

interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  onChange: (startDate: string, endDate: string) => void;
  variant?: 'pill' | 'modal';
  idPrefix?: string;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function toDateString(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

function parseMonthYear(dateStr: string): { year: number; month: number } {
  const today = getTodayDateString();
  const base = isValidDateString(dateStr) ? dateStr : today;
  const [y, m] = base.split('-').map(Number);
  return { year: y, month: m - 1 };
}

function formatReadableDate(dateStr: string): string {
  if (!isValidDateString(dateStr)) return 'Select date';
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

function formatMonthHeading(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });
}

export function DateRangePicker({
  startDate,
  endDate,
  onChange,
  variant = 'pill',
  idPrefix = 'date-range',
}: DateRangePickerProps) {
  const today = getTodayDateString();
  const [isOpen, setIsOpen] = useState(false);
  const [selectingEnd, setSelectingEnd] = useState(false);
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);
  const [view, setView] = useState(() => parseMonthYear(startDate));
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleClickOutside(event: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSelectingEnd(false);
        setHoveredDate(null);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setSelectingEnd(false);
        setHoveredDate(null);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(view.year, view.month, 1).getDay();
    const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
    const cells: (string | null)[] = [];

    for (let i = 0; i < firstWeekday; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push(toDateString(view.year, view.month, day));
    }
    return cells;
  }, [view.year, view.month]);

  function openCalendar(pickEnd: boolean) {
    setView(parseMonthYear(pickEnd && endDate ? endDate : startDate));
    setSelectingEnd(pickEnd);
    setIsOpen(true);
  }

  function shiftMonth(delta: number) {
    setView((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  }

  function handleDaySelect(dateStr: string) {
    if (dateStr < today) {
      return;
    }

    if (!selectingEnd) {
      const nextEnd = endDate && endDate >= dateStr ? endDate : dateStr;
      onChange(dateStr, nextEnd);
      setSelectingEnd(true);
    } else if (dateStr < startDate) {
      onChange(dateStr, startDate);
      setSelectingEnd(true);
    } else {
      onChange(startDate, dateStr);
      setSelectingEnd(false);
      setHoveredDate(null);
      setIsOpen(false);
    }
  }

  const todayMonth = parseMonthYear(today);
  const canGoPrev =
    view.year > todayMonth.year ||
    (view.year === todayMonth.year && view.month > todayMonth.month);

  const previewEnd =
    selectingEnd && hoveredDate && hoveredDate >= startDate
      ? hoveredDate
      : endDate;

  return (
    <div ref={wrapperRef} className="relative">
      <div
        className={
          variant === 'modal'
            ? 'grid grid-cols-2 gap-3'
            : 'grid grid-cols-2 gap-2'
        }
      >
        <button
          id={`${idPrefix}-start`}
          type="button"
          onClick={() => openCalendar(false)}
          aria-expanded={isOpen && !selectingEnd}
          aria-haspopup="dialog"
          className={
            variant === 'modal'
              ? `btn-press rounded-2xl border px-3.5 py-2.5 text-left ${
                  isOpen && !selectingEnd
                    ? 'border-[var(--se-brand)] bg-[var(--se-brand-soft)]'
                    : 'border-[var(--se-border)] bg-[var(--se-surface-soft)] hover:border-[var(--se-brand)]/50'
                }`
              : `btn-press rounded-2xl px-3 py-1.5 text-left lg:border-r lg:border-[var(--se-border)] lg:px-4 ${
                  isOpen && !selectingEnd
                    ? 'bg-[var(--se-surface-soft)]/90 ring-2 ring-[var(--se-brand)]/30'
                    : 'hover:bg-[var(--se-surface-soft)]/60'
                }`
          }
        >
          <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--se-text-muted)]">
            <Calendar
              className="h-3.5 w-3.5 text-[var(--se-brand)]"
              aria-hidden="true"
            />
            Check-in
          </span>
          <span className="tabular-nums mt-1 block text-sm font-medium text-[var(--se-text)]">
            {formatReadableDate(startDate)}
          </span>
        </button>

        <button
          id={`${idPrefix}-end`}
          type="button"
          onClick={() => openCalendar(true)}
          aria-expanded={isOpen && selectingEnd}
          aria-haspopup="dialog"
          className={
            variant === 'modal'
              ? `btn-press rounded-2xl border px-3.5 py-2.5 text-left ${
                  isOpen && selectingEnd
                    ? 'border-[var(--se-brand)] bg-[var(--se-brand-soft)]'
                    : 'border-[var(--se-border)] bg-[var(--se-surface-soft)] hover:border-[var(--se-brand)]/50'
                }`
              : `btn-press rounded-2xl px-3 py-1.5 text-left lg:border-r lg:border-[var(--se-border)] lg:px-4 ${
                  isOpen && selectingEnd
                    ? 'bg-[var(--se-surface-soft)]/90 ring-2 ring-[var(--se-brand)]/30'
                    : 'hover:bg-[var(--se-surface-soft)]/60'
                }`
          }
        >
          <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--se-text-muted)]">
            <Calendar
              className="h-3.5 w-3.5 text-[var(--se-brand)]"
              aria-hidden="true"
            />
            Check-out
          </span>
          <span className="tabular-nums mt-1 block text-sm font-medium text-[var(--se-text)]">
            {formatReadableDate(endDate)}
          </span>
        </button>
      </div>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Choose check-in and check-out dates"
          className="toast-enter absolute left-0 top-full z-50 mt-3 w-[min(328px,calc(100vw-2.5rem))] rounded-3xl border border-[var(--se-border)] bg-[var(--se-surface)] p-4 se-shadow-soft sm:left-1/2 sm:-translate-x-1/2"
        >
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              disabled={!canGoPrev}
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
              className="btn-press flex h-8 w-8 items-center justify-center rounded-full border border-[var(--se-border)] text-[var(--se-text)] hover:bg-[var(--se-surface-soft)] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <p className="font-display text-base font-semibold text-[var(--se-text)]">
              {formatMonthHeading(view.year, view.month)}
            </p>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
              className="btn-press flex h-8 w-8 items-center justify-center rounded-full border border-[var(--se-border)] text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <p className="mb-2 text-center text-[11px] font-medium text-[var(--se-text-muted)]">
            {selectingEnd ? 'Select check-out date' : 'Select check-in date'}
          </p>

          <div className="grid grid-cols-7 gap-y-1 text-center">
            {WEEKDAYS.map((day) => (
              <span
                key={day}
                className="pb-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--se-text-muted)]"
              >
                {day}
              </span>
            ))}

            {calendarCells.map((cell, idx) => {
              if (!cell) {
                return <span key={`empty-${idx}`} className="h-9" />;
              }

              const dayNum = Number(cell.split('-')[2]);
              const isPast = cell < today;
              const isStart = cell === startDate;
              const isEnd = cell === previewEnd;
              const inRange =
                Boolean(startDate) &&
                Boolean(previewEnd) &&
                cell > startDate &&
                cell < previewEnd;

              return (
                <button
                  key={cell}
                  type="button"
                  disabled={isPast}
                  onClick={() => handleDaySelect(cell)}
                  onMouseEnter={() => selectingEnd && setHoveredDate(cell)}
                  onMouseLeave={() => selectingEnd && setHoveredDate(null)}
                  aria-label={cell}
                  aria-pressed={isStart || isEnd}
                  className={`tabular-nums flex h-9 w-full items-center justify-center text-xs font-semibold transition ${
                    isPast
                      ? 'cursor-not-allowed text-[var(--se-text-muted)]/35 line-through'
                      : isStart || isEnd
                        ? 'rounded-full bg-[var(--se-brand)] text-white shadow-xs'
                        : inRange
                          ? 'bg-[var(--se-brand-soft)] text-[var(--se-text)] hover:bg-[var(--se-brand)]/25'
                          : 'rounded-full text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]'
                  }`}
                >
                  {dayNum}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-[var(--se-border)] pt-2.5 text-xs">
            <span className="tabular-nums text-[var(--se-text-muted)]">
              {formatReadableDate(startDate)} → {formatReadableDate(endDate)}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setSelectingEnd(false);
                setHoveredDate(null);
              }}
              className="btn-press rounded-full px-3 py-1 font-semibold text-[var(--se-brand)] hover:bg-[var(--se-brand-soft)]"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
