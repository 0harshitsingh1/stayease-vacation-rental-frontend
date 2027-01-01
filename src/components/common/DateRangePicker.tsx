import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  addDaysToDateString,
  getTodayDateString,
  isValidDateString,
} from '../../utils/hotelSearch';

export type DatePickerActiveField = 'checkin' | 'checkout' | null;

interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  onChange: (startDate: string, endDate: string) => void;
  variant?: 'pill' | 'modal';
  glass?: boolean;
  large?: boolean;
  idPrefix?: string;
  requireEndAfterStart?: boolean;
  openSignal?: { mode: 'checkin' | 'checkout'; seq: number };
  externalCloseSignal?: number;
  onActiveChange?: (active: DatePickerActiveField) => void;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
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

/**
 * Formats yyyy-MM-dd as "Wed, 30 Dec".
 */
function formatDateWithWeekday(dateStr: string): string {
  if (!isValidDateString(dateStr)) return 'Select date';
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return `${WEEKDAYS_SHORT[date.getDay()]}, ${d} ${MONTHS_SHORT[date.getMonth()]}`;
}

function formatMonthHeading(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

export function DateRangePicker({
  startDate,
  endDate,
  onChange,
  variant = 'pill',
  glass = false,
  large = false,
  idPrefix = 'date-range',
  requireEndAfterStart = false,
  openSignal,
  externalCloseSignal,
  onActiveChange,
}: DateRangePickerProps) {
  const today = getTodayDateString();
  const [isOpen, setIsOpen] = useState(false);
  const [selectingEnd, setSelectingEnd] = useState(false);
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);
  const [view, setView] = useState(() => parseMonthYear(startDate));
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!onActiveChange) return;
    if (!isOpen) {
      onActiveChange(null);
    } else {
      onActiveChange(selectingEnd ? 'checkout' : 'checkin');
    }
  }, [isOpen, selectingEnd, onActiveChange]);

  useEffect(() => {
    if (!openSignal) return;
    const pickEnd = openSignal.mode === 'checkout';
    setView(parseMonthYear(pickEnd && endDate ? endDate : startDate));
    setSelectingEnd(pickEnd);
    setIsOpen(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openSignal?.seq]);

  useEffect(() => {
    if (!externalCloseSignal) return;
    setIsOpen(false);
    setSelectingEnd(false);
    setHoveredDate(null);
  }, [externalCloseSignal]);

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
    if (isOpen && selectingEnd === pickEnd) {
      setIsOpen(false);
      setSelectingEnd(false);
      setHoveredDate(null);
      return;
    }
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
      const minNextEnd = requireEndAfterStart
        ? addDaysToDateString(dateStr, 1)
        : dateStr;
      const nextEnd =
        endDate &&
        (requireEndAfterStart ? endDate > dateStr : endDate >= dateStr)
          ? endDate
          : minNextEnd;
      onChange(dateStr, nextEnd);
      setSelectingEnd(true);
    } else if (
      requireEndAfterStart ? dateStr <= startDate : dateStr < startDate
    ) {
      return;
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
    selectingEnd &&
    hoveredDate &&
    (requireEndAfterStart ? hoveredDate > startDate : hoveredDate >= startDate)
      ? hoveredDate
      : endDate;

  const isCheckInActive = isOpen && !selectingEnd;
  const isCheckOutActive = isOpen && selectingEnd;

  const labelClass = large
    ? glass
      ? 'font-modern text-[11px] font-semibold uppercase tracking-[0.09em] text-[#c4b5fd]'
      : 'font-modern text-[11px] font-semibold uppercase tracking-[0.09em] text-[#6d28d9]'
    : glass
      ? 'text-[12px] font-bold leading-none text-[#d4d0dc]'
      : 'text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--se-text-muted)]';

  const valueClass = large
    ? glass
      ? 'font-modern tabular-nums mt-0.5 block whitespace-nowrap text-[16.5px] font-semibold leading-tight tracking-[-0.01em] text-white md:text-[15px] lg:text-[17.5px]'
      : 'font-modern tabular-nums mt-0.5 block whitespace-nowrap text-[16.5px] font-semibold leading-tight tracking-[-0.01em] text-[#0f172a] md:text-[15px] lg:text-[17.5px]'
    : glass
      ? 'tabular-nums mt-1 block whitespace-nowrap text-[16px] font-semibold leading-tight text-white md:text-[13.5px] lg:text-[17px]'
      : 'tabular-nums mt-0.5 block whitespace-nowrap text-[14px] font-semibold leading-tight text-[var(--se-text)]';

  const iconClass = large
    ? glass
      ? 'h-4 w-4 shrink-0 text-[#c4b5fd]'
      : 'h-4 w-4 shrink-0 text-[#7c3aed]'
    : glass
      ? 'h-3.5 w-3.5 shrink-0 text-[#e8475f]'
      : 'h-3.5 w-3.5 shrink-0 text-[var(--se-brand)]';

  function getTriggerClass(active: boolean) {
    if (variant === 'modal') {
      return `btn-press min-h-[52px] rounded-2xl border px-3.5 py-2.5 text-left ${
        active
          ? 'border-[var(--se-brand)] bg-[var(--se-brand-soft)]'
          : 'border-[var(--se-border)] bg-[var(--se-surface-soft)] hover:border-[var(--se-brand)]/50'
      }`;
    }

    if (large) {
      return `flex h-full min-h-[60px] w-full flex-col justify-center rounded-2xl px-4 py-2.5 text-left transition md:min-h-0 md:rounded-full md:px-4 lg:px-6 ${
        glass
          ? active
            ? 'bg-violet-500/18 ring-2 ring-violet-400/70'
            : 'border border-white/12 bg-white/[0.04] hover:bg-white/[0.08] md:border-0 md:bg-transparent'
          : active
            ? 'bg-violet-50 ring-2 ring-violet-500/40'
            : 'border border-[#e2e8f0] bg-[#f8fafc] hover:bg-violet-50/70 md:border-0 md:bg-transparent'
      }`;
    }

    if (glass) {
      return `flex h-full min-h-[56px] w-full flex-col justify-center rounded-2xl px-4 py-2.5 text-left transition md:min-h-0 md:rounded-full md:px-2.5 lg:px-5 ${
        active
          ? 'se-glass-section-active'
          : 'hover:bg-white/[0.09] focus-visible:bg-white/[0.12]'
      }`;
    }

    return `btn-press flex h-full min-h-[48px] w-full flex-col justify-center rounded-2xl px-4 py-2 text-left transition md:rounded-full ${
      active
        ? 'bg-[var(--se-surface-soft)] ring-2 ring-[var(--se-brand)]/35'
        : 'hover:bg-[var(--se-surface-soft)]/70'
    }`;
  }

  const popoverSurfaceClass = glass
    ? 'se-glass-dropdown text-white'
    : 'border border-[var(--se-border)] bg-[var(--se-surface)] text-[var(--se-text)] se-shadow-soft';

  return (
    <div ref={wrapperRef} className="relative h-full w-full">
      <div
        className={
          variant === 'modal'
            ? 'grid grid-cols-2 gap-3'
            : glass
              ? 'grid h-full grid-cols-2 gap-2 md:grid-cols-[1fr_auto_1fr] md:items-center md:gap-0'
              : 'grid h-full grid-cols-2 gap-2 md:grid-cols-[1fr_auto_1fr] md:items-center md:gap-0'
        }
      >
        <button
          id={`${idPrefix}-start`}
          type="button"
          onClick={() => openCalendar(false)}
          aria-expanded={isCheckInActive}
          aria-haspopup="dialog"
          className={`${getTriggerClass(isCheckInActive)} ${
            glass && !large ? 'border border-white/15 bg-white/[0.04] md:border-0 md:bg-transparent' : ''
          }`}
        >
          <span className={`flex items-center gap-1.5 ${labelClass}`}>
            <Calendar className={iconClass} aria-hidden="true" />
            Check-in
          </span>
          <span className={valueClass}>{formatDateWithWeekday(startDate)}</span>
        </button>

        {variant !== 'modal' && (
          <span
            aria-hidden="true"
            className={`hidden w-px md:block ${
              large ? 'h-10' : 'h-8'
            } ${
              glass ? 'bg-white/[0.16]' : 'bg-[var(--se-border)]'
            }`}
          />
        )}

        <button
          id={`${idPrefix}-end`}
          type="button"
          onClick={() => openCalendar(true)}
          aria-expanded={isCheckOutActive}
          aria-haspopup="dialog"
          className={`${getTriggerClass(isCheckOutActive)} ${
            glass && !large ? 'border border-white/15 bg-white/[0.04] md:border-0 md:bg-transparent' : ''
          }`}
        >
          <span className={`flex items-center gap-1.5 ${labelClass}`}>
            <Calendar className={iconClass} aria-hidden="true" />
            Check-out
          </span>
          <span className={valueClass}>{formatDateWithWeekday(endDate)}</span>
        </button>
      </div>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Choose check-in and check-out dates"
          data-lenis-prevent
          className={`toast-enter absolute left-1/2 top-full z-50 mt-3 max-h-[min(460px,calc(100dvh-6rem))] w-[min(340px,calc(100vw-2rem))] -translate-x-1/2 overflow-y-auto rounded-3xl p-4 ${popoverSurfaceClass}`}
        >
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              disabled={!canGoPrev}
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
              className={`btn-press flex h-11 w-11 items-center justify-center rounded-full border transition disabled:cursor-not-allowed disabled:opacity-35 md:h-9 md:w-9 ${
                glass
                  ? 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                  : 'border-[var(--se-border)] text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]'
              }`}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <p
              className={`font-display text-base font-semibold ${
                glass ? 'text-white' : 'text-[var(--se-text)]'
              }`}
            >
              {formatMonthHeading(view.year, view.month)}
            </p>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
              className={`btn-press flex h-10 w-10 items-center justify-center rounded-full border transition md:h-9 md:w-9 ${
                glass
                  ? 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                  : 'border-[var(--se-border)] text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]'
              }`}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mb-2.5 flex items-center justify-center gap-2 text-xs font-medium">
            <button
              type="button"
              onClick={() => setSelectingEnd(false)}
              className={`rounded-full px-3 py-1 transition ${
                !selectingEnd
                  ? 'bg-[#e8475f] font-semibold text-white'
                  : glass
                    ? 'text-[#d4d0dc] hover:bg-white/10'
                    : 'text-[var(--se-text-muted)] hover:bg-[var(--se-surface-soft)]'
              }`}
            >
              Check-in
            </button>
            <button
              type="button"
              onClick={() => setSelectingEnd(true)}
              className={`rounded-full px-3 py-1 transition ${
                selectingEnd
                  ? 'bg-[#e8475f] font-semibold text-white'
                  : glass
                    ? 'text-[#d4d0dc] hover:bg-white/10'
                    : 'text-[var(--se-text-muted)] hover:bg-[var(--se-surface-soft)]'
              }`}
            >
              Check-out
            </button>
          </div>

          <div className="grid grid-cols-7 gap-y-1 text-center">
            {WEEKDAYS.map((day) => (
              <span
                key={day}
                className={`pb-1 text-[11px] font-bold uppercase tracking-wide ${
                  glass ? 'text-[#d4d0dc]/80' : 'text-[var(--se-text-muted)]'
                }`}
              >
                {day}
              </span>
            ))}

            {calendarCells.map((cell, idx) => {
              if (!cell) {
                return <span key={`empty-${idx}`} className="h-10 md:h-9" />;
              }

              const dayNum = Number(cell.split('-')[2]);
              const isPast = cell < today;
              const isBeforeMinEnd =
                selectingEnd &&
                (requireEndAfterStart ? cell <= startDate : cell < startDate);
              const isDisabled = isPast || isBeforeMinEnd;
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
                  disabled={isDisabled}
                  onClick={() => handleDaySelect(cell)}
                  onMouseEnter={() => selectingEnd && !isDisabled && setHoveredDate(cell)}
                  onMouseLeave={() => selectingEnd && setHoveredDate(null)}
                  aria-label={formatDateWithWeekday(cell)}
                  aria-pressed={isStart || isEnd}
                  className={`tabular-nums flex h-10 w-full items-center justify-center text-xs font-semibold transition md:h-9 ${
                    isDisabled
                      ? glass
                        ? 'cursor-not-allowed text-white/25 line-through'
                        : 'cursor-not-allowed text-[var(--se-text-muted)]/35 line-through'
                      : isStart || isEnd
                        ? 'rounded-full bg-[#e8475f] text-white shadow-[0_4px_14px_rgba(232,71,95,0.45)]'
                        : inRange
                          ? glass
                            ? 'bg-[#e8475f]/25 text-white hover:bg-[#e8475f]/40'
                            : 'bg-[var(--se-brand-soft)] text-[var(--se-text)] hover:bg-[var(--se-brand)]/25'
                          : glass
                            ? 'rounded-full text-white hover:bg-white/15'
                            : 'rounded-full text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]'
                  }`}
                >
                  {dayNum}
                </button>
              );
            })}
          </div>

          <div
            className={`mt-3 flex items-center justify-between border-t pt-2.5 text-xs ${
              glass ? 'border-white/15' : 'border-[var(--se-border)]'
            }`}
          >
            <span
              className={`tabular-nums font-medium ${
                glass ? 'text-[#d4d0dc]' : 'text-[var(--se-text-muted)]'
              }`}
            >
              {formatDateWithWeekday(startDate)} →{' '}
              {formatDateWithWeekday(endDate)}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setSelectingEnd(false);
                setHoveredDate(null);
              }}
              className={`btn-press min-h-[44px] rounded-full px-4 py-1 font-semibold transition md:min-h-[36px] md:px-3.5 ${
                glass
                  ? 'text-[#ff8596] hover:bg-white/10'
                  : 'text-[var(--se-brand)] hover:bg-[var(--se-brand-soft)]'
              }`}
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
