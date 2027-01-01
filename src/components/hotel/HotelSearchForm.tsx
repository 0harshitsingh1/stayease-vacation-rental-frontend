import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { BedDouble, Loader2, MapPin, Minus, Plus, Search } from 'lucide-react';
import {
  getCitySuggestions,
  normalizeCityName,
  type CitySuggestionMatch,
} from '../../utils/citySearch';
import {
  addDaysToDateString,
  DEFAULT_ROOM_COUNT,
  getTodayDateString,
  validateHotelSearch,
  type HotelSearchValidationInput,
} from '../../utils/hotelSearch';
import { Alert } from '../common/Alert';
import { DateRangePicker, type DatePickerActiveField } from '../common/DateRangePicker';

type ActiveSection = 'city' | 'checkin' | 'checkout' | 'rooms' | null;

interface HotelSearchFormProps {
  initialValues?: Partial<HotelSearchValidationInput>;
  onSearch: (values: HotelSearchValidationInput) => void;
  variant?: 'hero' | 'compact';
  size?: 'default' | 'large';
  glass?: boolean;
  lightGlass?: boolean;
  submitLabel?: string;
  focusDateSignal?: number;
  isLoading?: boolean;
}

export function HotelSearchForm({
  initialValues,
  onSearch,
  variant = 'hero',
  size = 'default',
  glass = false,
  lightGlass = false,
  submitLabel = 'Search',
  focusDateSignal,
  isLoading = false,
}: HotelSearchFormProps) {
  const today = getTodayDateString();
  const defaultStart = initialValues?.startDate ?? today;
  const defaultEnd =
    initialValues?.endDate && initialValues.endDate > defaultStart
      ? initialValues.endDate
      : addDaysToDateString(defaultStart, 1);

  const [city, setCity] = useState(initialValues?.city ?? '');
  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(defaultEnd);
  const [roomCount, setRoomCount] = useState(
    initialValues?.roomCount ?? DEFAULT_ROOM_COUNT,
  );
  const [error, setError] = useState<string | null>(null);
  const [cityError, setCityError] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [activeSection, setActiveSection] = useState<ActiveSection>(null);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dateOpenSignal, setDateOpenSignal] = useState<{
    mode: 'checkin' | 'checkout';
    seq: number;
  }>();
  const [dateCloseSignal, setDateCloseSignal] = useState(0);

  const formRef = useRef<HTMLFormElement | null>(null);
  const cityWrapperRef = useRef<HTMLDivElement | null>(null);
  const cityInputRef = useRef<HTMLInputElement | null>(null);
  const roomsSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialValues?.city !== undefined) {
      setCity(initialValues.city);
      if (initialValues.city.trim()) {
        setCityError(false);
      }
    }
    if (initialValues?.startDate !== undefined) {
      setStartDate(initialValues.startDate);
    }
    if (initialValues?.endDate !== undefined) {
      setEndDate(initialValues.endDate);
    }
    if (initialValues?.roomCount !== undefined) {
      setRoomCount(initialValues.roomCount);
    }
    setError(null);
  }, [
    initialValues?.city,
    initialValues?.startDate,
    initialValues?.endDate,
    initialValues?.roomCount,
  ]);

  useEffect(() => {
    if (!focusDateSignal) {
      return;
    }
    if (initialValues?.city !== undefined) {
      setCity(initialValues.city);
      setCityError(false);
    }
    const timer = window.setTimeout(() => {
      setSuggestionsOpen(false);
      setDateOpenSignal((prev) => ({
        mode: 'checkin',
        seq: (prev?.seq ?? 0) + 1,
      }));
    }, 260);
    return () => window.clearTimeout(timer);
  }, [focusDateSignal, initialValues?.city]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      const target = event.target as Node;
      if (cityWrapperRef.current && !cityWrapperRef.current.contains(target)) {
        setSuggestionsOpen(false);
        setHighlightedIndex(-1);
        setActiveSection((prev) => (prev === 'city' ? null : prev));
      }
      if (roomsSectionRef.current && !roomsSectionRef.current.contains(target)) {
        setActiveSection((prev) => (prev === 'rooms' ? null : prev));
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const filteredSuggestions = useMemo(
    () => getCitySuggestions(city, 7),
    [city],
  );

  const handleDateActiveChange = useCallback((active: DatePickerActiveField) => {
    if (active) {
      setSuggestionsOpen(false);
      setHighlightedIndex(-1);
      setActiveSection(active);
    } else {
      setActiveSection((prev) =>
        prev === 'checkin' || prev === 'checkout' ? null : prev,
      );
    }
  }, []);

  function handleDateChange(nextStart: string, nextEnd: string) {
    setStartDate(nextStart);
    setEndDate(nextEnd);
    if (error) setError(null);
  }

  function stepRooms(delta: number) {
    setRoomCount((prev) => Math.max(1, prev + delta));
    setDateCloseSignal((c) => c + 1);
    setSuggestionsOpen(false);
    setActiveSection('rooms');
    if (error) setError(null);
  }

  function activateCitySection() {
    setDateCloseSignal((c) => c + 1);
    setActiveSection('city');
    setSuggestionsOpen(true);
    cityInputRef.current?.focus();
  }

  function selectSuggestion(suggestion: CitySuggestionMatch) {
    setCity(suggestion.city);
    setCityError(false);
    setError(null);
    setSuggestionsOpen(false);
    setHighlightedIndex(-1);
    setDateOpenSignal((prev) => ({
      mode: 'checkin',
      seq: (prev?.seq ?? 0) + 1,
    }));
  }

  function handleCityKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setSuggestionsOpen(true);
      setHighlightedIndex((prev) =>
        filteredSuggestions.length === 0
          ? -1
          : (prev + 1) % filteredSuggestions.length,
      );
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setSuggestionsOpen(true);
      setHighlightedIndex((prev) =>
        filteredSuggestions.length === 0
          ? -1
          : prev <= 0
            ? filteredSuggestions.length - 1
            : prev - 1,
      );
      return;
    }

    if (event.key === 'Enter' && suggestionsOpen && highlightedIndex >= 0) {
      const picked = filteredSuggestions[highlightedIndex];
      if (picked) {
        event.preventDefault();
        selectSuggestion(picked);
      }
      return;
    }

    if (event.key === 'Escape') {
      setSuggestionsOpen(false);
      setHighlightedIndex(-1);
      setActiveSection(null);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setDateCloseSignal((c) => c + 1);
    setSuggestionsOpen(false);

    if (!city.trim()) {
      setCityError(true);
      setError('Enter a city');
      setActiveSection('city');
      setShakeKey((k) => k + 1);
      cityInputRef.current?.focus();
      return;
    }

    const baseError = validateHotelSearch({
      city,
      startDate,
      endDate,
      roomCount,
    });

    if (baseError) {
      setCityError(false);
      setError(baseError);
      return;
    }

    if (endDate <= startDate) {
      setCityError(false);
      setError('Check-out date must be after the check-in date.');
      setDateOpenSignal((prev) => ({
        mode: 'checkout',
        seq: (prev?.seq ?? 0) + 1,
      }));
      return;
    }

    const normalizedCity = normalizeCityName(city);
    setCity(normalizedCity);
    setCityError(false);
    setError(null);
    setIsSubmitting(true);
    onSearch({
      city: normalizedCity,
      startDate,
      endDate,
      roomCount,
    });
    window.setTimeout(() => setIsSubmitting(false), 600);
  }

  const isCompact = variant === 'compact';
  const isLarge = size === 'large' && !isCompact;
  const isGlass = glass && !lightGlass;
  const busy = isLoading || isSubmitting;

  const barClass = isCompact
    ? 'rounded-2xl border border-[var(--se-border)] bg-[var(--se-surface)] p-3 shadow-sm md:rounded-full md:p-2'
    : isLarge
      ? 'se-explore-booking-bar rounded-[28px] p-3.5 sm:p-4 md:h-[90px] md:rounded-full md:py-2.5 md:pl-3 md:pr-2.5'
      : isGlass
        ? 'se-glass-bar rounded-2xl p-3.5 md:h-[72px] md:rounded-full md:py-[8px] md:pl-2 md:pr-[8px]'
        : lightGlass
          ? 'rounded-2xl border border-[#0f172a]/12 bg-white/92 p-3.5 shadow-[0_20px_50px_-16px_rgba(15,23,42,0.22)] backdrop-blur-xl md:h-[72px] md:rounded-full md:py-[8px] md:pl-2 md:pr-[8px]'
          : 'rounded-2xl border border-[var(--se-border)] bg-[var(--se-surface)] p-4 shadow-xl md:h-[76px] md:rounded-full md:py-[9px] md:pl-2 md:pr-[9px]';

  const dividerClass = isGlass ? 'bg-white/[0.16]' : 'bg-[var(--se-border)]';
  const labelClass = isLarge
    ? isGlass
      ? 'font-modern text-[11px] font-semibold uppercase tracking-[0.09em] text-[#ff9eb0]'
      : 'font-modern text-[11px] font-semibold uppercase tracking-[0.09em] text-[#e11d74]'
    : isGlass
      ? 'text-[12px] font-bold leading-none text-[#d4d0dc]'
      : 'text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--se-text-muted)]';
  const roomsLabelClass = isLarge
    ? isGlass
      ? 'font-modern text-[11px] font-semibold uppercase tracking-[0.09em] text-[#67e8f9]'
      : 'font-modern text-[11px] font-semibold uppercase tracking-[0.09em] text-[#0891b2]'
    : labelClass;
  const iconClass = isLarge
    ? isGlass
      ? 'h-4 w-4 shrink-0 text-[#ff6b8b]'
      : 'h-4 w-4 shrink-0 text-[#e11d74]'
    : isGlass
      ? 'h-3.5 w-3.5 shrink-0 text-[#e8475f]'
      : 'h-3.5 w-3.5 shrink-0 text-[var(--se-brand)]';
  const roomsIconClass = isLarge
    ? isGlass
      ? 'h-4 w-4 shrink-0 text-[#22d3ee]'
      : 'h-4 w-4 shrink-0 text-[#0891b2]'
    : iconClass;
  const valueClass = isLarge
    ? isGlass
      ? 'font-modern text-[17px] font-semibold leading-tight tracking-[-0.01em] text-white md:text-[15.5px] lg:text-[18.5px]'
      : 'font-modern text-[17px] font-semibold leading-tight tracking-[-0.01em] text-[#0f172a] md:text-[15.5px] lg:text-[18.5px]'
    : isGlass
      ? 'text-[16px] font-semibold leading-tight text-white md:text-[13.5px] lg:text-[17px]'
      : 'text-[14px] font-semibold leading-tight text-[var(--se-text)]';
  const stepperBtnClass = isLarge
    ? isGlass
      ? 'border-cyan-300/35 bg-cyan-400/12 text-white hover:bg-cyan-400/24 disabled:opacity-35'
      : 'border-cyan-600/25 bg-cyan-50 text-[#0f172a] hover:bg-cyan-100 disabled:opacity-35'
    : isGlass
      ? 'border-white/25 bg-white/[0.08] text-white hover:bg-white/20 disabled:opacity-35'
      : 'border-[var(--se-border)] bg-[var(--se-surface-soft)] text-[var(--se-text)] hover:bg-[var(--se-border)]/70 disabled:opacity-35';

  const citySectionState = cityError
    ? 'se-glass-section-error'
    : activeSection === 'city'
      ? isLarge
        ? isGlass
          ? 'bg-rose-500/16 ring-2 ring-rose-400/70'
          : 'bg-rose-50 ring-2 ring-rose-500/40'
        : isGlass
          ? 'se-glass-section-active'
          : 'bg-[var(--se-surface-soft)] ring-2 ring-[var(--se-brand)]/35'
      : isLarge
        ? isGlass
          ? 'border border-white/12 bg-white/[0.04] hover:bg-white/[0.08] md:border-0 md:bg-transparent'
          : 'border border-[#e2e8f0] bg-[#f8fafc] hover:bg-rose-50/60 md:border-0 md:bg-transparent'
        : isGlass
          ? 'hover:bg-white/[0.09]'
          : 'hover:bg-[var(--se-surface-soft)]/70';

  const roomsSectionState =
    activeSection === 'rooms'
      ? isLarge
        ? isGlass
          ? 'bg-cyan-500/16 ring-2 ring-cyan-400/70'
          : 'bg-cyan-50 ring-2 ring-cyan-500/40'
        : isGlass
          ? 'se-glass-section-active'
          : 'bg-[var(--se-surface-soft)] ring-2 ring-[var(--se-brand)]/35'
      : isLarge
        ? isGlass
          ? 'border border-white/12 bg-white/[0.04] hover:bg-white/[0.08] md:border-0 md:bg-transparent'
          : 'border border-[#e2e8f0] bg-[#f8fafc] hover:bg-cyan-50/60 md:border-0 md:bg-transparent'
        : isGlass
          ? 'hover:bg-white/[0.09]'
          : 'hover:bg-[var(--se-surface-soft)]/70';

  const listboxId = `city-suggestions-${variant}`;

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className={
        isCompact
          ? 'w-full'
          : isLarge
            ? 'mx-auto w-full max-w-[1180px]'
            : 'mx-auto w-full max-w-[1000px]'
      }
    >
      <div
        className={`${barClass} grid grid-cols-1 gap-2.5 md:grid-cols-[1.65fr_auto_2.2fr_auto_1.5fr_auto] md:items-center md:gap-0 lg:grid-cols-[2fr_auto_2.4fr_auto_1.35fr_auto]`}
      >
        {/* City Section (2fr) */}
        <div ref={cityWrapperRef} className="relative h-full w-full">
          <div
            key={cityError ? shakeKey : 0}
            onClick={activateCitySection}
            className={`flex h-full cursor-text flex-col justify-center rounded-2xl px-4 py-2.5 transition md:min-h-0 md:rounded-full ${
              isLarge ? 'min-h-[60px] md:px-5 lg:px-7' : 'min-h-[56px] md:px-3 lg:px-5'
            } ${
              isGlass && !isLarge
                ? 'border border-white/15 bg-white/[0.04] md:border-0 md:bg-transparent'
                : ''
            } ${citySectionState} ${cityError ? 'alert-shake' : ''}`}
          >
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={`search-city-${variant}`}
                className={`flex cursor-pointer items-center gap-1.5 ${labelClass}`}
              >
                <MapPin className={iconClass} aria-hidden="true" />
                City
              </label>
              {cityError && (
                <span
                  role="alert"
                  className={`text-[11px] font-bold ${
                    isGlass ? 'text-[#ff8596]' : 'text-[var(--se-brand-text)]'
                  }`}
                >
                  Enter a city
                </span>
              )}
            </div>
            <input
              ref={cityInputRef}
              id={`search-city-${variant}`}
              type="text"
              role="combobox"
              aria-expanded={suggestionsOpen}
              aria-controls={listboxId}
              aria-autocomplete="list"
              aria-invalid={cityError}
              aria-activedescendant={
                suggestionsOpen && highlightedIndex >= 0
                  ? `${listboxId}-opt-${highlightedIndex}`
                  : undefined
              }
              autoComplete="off"
              value={city}
              onFocus={() => {
                setDateCloseSignal((c) => c + 1);
                setActiveSection('city');
                setSuggestionsOpen(true);
              }}
              onChange={(event) => {
                setCity(event.target.value);
                setHighlightedIndex(-1);
                setSuggestionsOpen(true);
                if (cityError) setCityError(false);
                if (error) setError(null);
              }}
              onKeyDown={handleCityKeyDown}
              placeholder={cityError ? 'Enter a city' : 'Where are you going?'}
              className={`mt-1 block w-full bg-transparent focus:outline-none ${valueClass} ${
                isGlass
                  ? cityError
                    ? 'placeholder:font-semibold placeholder:text-[#ff9aa8]'
                    : 'placeholder:font-normal placeholder:text-white/60'
                  : 'placeholder:font-normal placeholder:text-[var(--se-text-muted)]/80'
              }`}
            />
          </div>

          {suggestionsOpen && filteredSuggestions.length > 0 && (
            <ul
              id={listboxId}
              role="listbox"
              aria-label="City suggestions"
              data-lenis-prevent
              className={`toast-enter absolute left-0 top-full z-50 mt-3 max-h-72 w-full min-w-[260px] overflow-y-auto rounded-3xl p-2 ${
                isGlass
                  ? 'se-glass-dropdown text-white'
                  : 'border border-[var(--se-border)] bg-[var(--se-surface)] text-[var(--se-text)] se-shadow-soft'
              }`}
            >
              {!city.trim() && (
                <li
                  role="presentation"
                  className={`px-3 pb-1.5 pt-1 text-[11px] font-bold uppercase tracking-[0.08em] ${
                    isGlass ? 'text-[#d4d0dc]/80' : 'text-[var(--se-text-muted)]'
                  }`}
                >
                  Popular destinations
                </li>
              )}
              {filteredSuggestions.map((item, idx) => {
                const isHighlighted = idx === highlightedIndex;
                return (
                  <li
                    key={item.city}
                    id={`${listboxId}-opt-${idx}`}
                    role="option"
                    aria-selected={isHighlighted}
                    onMouseDown={(event) => {
                      event.preventDefault();
                      selectSuggestion(item);
                    }}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    className={`flex min-h-[44px] cursor-pointer items-center gap-3 rounded-2xl px-3 py-2 transition ${
                      isHighlighted
                        ? isGlass
                          ? 'bg-[#e8475f]/25 text-white'
                          : 'bg-[var(--se-brand-soft)] text-[var(--se-text)]'
                        : isGlass
                          ? 'hover:bg-white/10'
                          : 'hover:bg-[var(--se-surface-soft)]'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        isGlass
                          ? 'bg-white/10 text-[#e8475f]'
                          : 'bg-[var(--se-brand-soft)] text-[var(--se-brand)]'
                      }`}
                    >
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1 text-left">
                      <span className="block truncate text-sm font-semibold">
                        {item.city}
                      </span>
                      <span
                        className={`block truncate text-xs ${
                          isGlass
                            ? 'text-[#d4d0dc]/85'
                            : 'text-[var(--se-text-muted)]'
                        }`}
                      >
                        {item.matchedAlias
                          ? `${item.region} · also known as ${item.matchedAlias}`
                          : item.region}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <span
          aria-hidden="true"
          className={`hidden w-px md:block ${isLarge ? 'h-10' : 'h-8'} ${dividerClass}`}
        />

        {/* Check-in (1.2fr) + Check-out (1.2fr) */}
        <DateRangePicker
          startDate={startDate}
          endDate={endDate}
          onChange={handleDateChange}
          variant="pill"
          glass={isGlass}
          large={isLarge}
          requireEndAfterStart
          openSignal={dateOpenSignal}
          externalCloseSignal={dateCloseSignal}
          onActiveChange={handleDateActiveChange}
          idPrefix={`search-dates-${variant}`}
        />

        <span
          aria-hidden="true"
          className={`hidden w-px md:block ${isLarge ? 'h-10' : 'h-8'} ${dividerClass}`}
        />

        {/* Rooms Section (1.3fr) */}
        <div
          ref={roomsSectionRef}
          onClick={() => {
            setDateCloseSignal((c) => c + 1);
            setSuggestionsOpen(false);
            setActiveSection('rooms');
          }}
          className={`flex h-full cursor-pointer items-center justify-between gap-2 rounded-2xl px-4 py-2 transition md:min-h-0 md:rounded-full ${
            isLarge ? 'min-h-[60px] md:px-4 lg:px-5' : 'min-h-[56px] md:px-2.5 lg:px-4'
          } ${
            isGlass && !isLarge
              ? 'border border-white/15 bg-white/[0.04] md:border-0 md:bg-transparent'
              : ''
          } ${roomsSectionState}`}
        >
          <div className="text-left">
            <span className={`flex items-center gap-1.5 ${roomsLabelClass}`}>
              <BedDouble className={roomsIconClass} aria-hidden="true" />
              Rooms
            </span>
            <span aria-live="polite" className={`tabular-nums mt-0.5 block ${valueClass}`}>
              {roomCount}
            </span>
          </div>

          <div className="flex items-center gap-1 lg:gap-1.5">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                stepRooms(-1);
              }}
              disabled={roomCount <= 1}
              aria-label="Decrease rooms"
              className={`btn-press flex h-11 w-11 items-center justify-center rounded-full border transition disabled:cursor-not-allowed ${
                isLarge ? 'md:h-9 md:w-9 lg:h-10 lg:w-10' : 'md:h-8 md:w-8 lg:h-9 lg:w-9'
              } ${stepperBtnClass}`}
            >
              <Minus className="h-4 w-4 md:h-3.5 md:w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                stepRooms(1);
              }}
              aria-label="Increase rooms"
              className={`btn-press flex h-11 w-11 items-center justify-center rounded-full border transition ${
                isLarge ? 'md:h-9 md:w-9 lg:h-10 lg:w-10' : 'md:h-8 md:w-8 lg:h-9 lg:w-9'
              } ${stepperBtnClass}`}
            >
              <Plus className="h-4 w-4 md:h-3.5 md:w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Search Button inside bar on right */}
        <button
          type="submit"
          disabled={busy}
          aria-busy={busy}
          className={`btn-press flex w-full shrink-0 items-center justify-center gap-2.5 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a855f7] focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-85 md:w-auto md:rounded-full ${
            isLarge
              ? 'se-explore-search-btn font-modern h-[54px] rounded-2xl px-8 text-[16px] font-semibold tracking-[-0.01em] md:ml-2 md:h-[66px] md:px-7 lg:px-10 lg:text-[17px]'
              : `h-[48px] rounded-xl px-6 text-[15px] font-semibold md:ml-1 md:h-[54px] md:px-5 lg:px-7 lg:text-[15.5px] ${
                  isGlass
                    ? 'se-search-btn'
                    : 'bg-[var(--se-brand-cta)] hover:bg-[var(--se-brand-hover)]'
                }`
          }`}
        >
          {busy ? (
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          ) : (
            <Search className="h-5 w-5 stroke-[2.4]" aria-hidden="true" />
          )}
          <span>{busy ? 'Searching...' : submitLabel}</span>
        </button>
      </div>

      {error && !cityError && (
        <div className="mt-3">
          <Alert variant="error">{error}</Alert>
        </div>
      )}
    </form>
  );
}
