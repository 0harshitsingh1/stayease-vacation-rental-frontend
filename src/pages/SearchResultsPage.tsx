import { useEffect, useMemo, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import {
  ArrowUpDown,
  RefreshCw,
  RotateCcw,
  SearchX,
  SlidersHorizontal,
} from 'lucide-react';
import { searchHotels } from '../api/hotels';
import { Alert } from '../components/Alert';
import { Button } from '../components/Button';
import { HotelCard } from '../components/HotelCard';
import { HotelSearchForm } from '../components/HotelSearchForm';
import { Pagination } from '../components/Pagination';
import {
  addDaysToDateString,
  buildSearchQueryParams,
  DEFAULT_PAGE_SIZE,
  getTodayDateString,
  parseSearchQueryParams,
  type HotelSearchValidationInput,
} from '../lib/hotelSearch';
import { FEATURED_DESTINATIONS } from '../lib/stockPhotos';
import { ApiRequestError } from '../types/api';
import type { HotelSearchResponse } from '../types/hotel';

type SortOption = 'default' | 'price_asc' | 'price_desc' | 'name_asc';

const MAX_PRICE_FILTERS: { label: string; value: number | null }[] = [
  { label: 'Any price', value: null },
  { label: 'Under ₹3,000', value: 3000 },
  { label: 'Under ₹6,000', value: 6000 },
  { label: 'Under ₹10,000', value: 10000 },
];

function HotelCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-[var(--se-border)] bg-[var(--se-surface)]">
      <div className="aspect-[4/3] w-full animate-pulse bg-[var(--se-surface-soft)]" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-2/3 animate-pulse rounded bg-[var(--se-surface-soft)]" />
        <div className="h-4 w-1/3 animate-pulse rounded bg-[var(--se-surface-soft)]" />
        <div className="h-3.5 w-3/4 animate-pulse rounded bg-[var(--se-surface-soft)]" />
        <div className="flex gap-1.5">
          <div className="h-5 w-16 animate-pulse rounded-full bg-[var(--se-surface-soft)]" />
          <div className="h-5 w-16 animate-pulse rounded-full bg-[var(--se-surface-soft)]" />
        </div>
        <div className="border-t border-[var(--se-border)] pt-4">
          <div className="h-5 w-1/2 animate-pulse rounded bg-[var(--se-surface-soft)]" />
        </div>
      </div>
    </div>
  );
}

export function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const parsed = useMemo(
    () => parseSearchQueryParams(searchParams),
    [searchParams],
  );

  const [results, setResults] = useState<HotelSearchResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryCounter, setRetryCounter] = useState(0);

  // Client-side filter & sort controls over the currently loaded page
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [activeOnly, setActiveOnly] = useState(false);

  const city = parsed.params?.city ?? '';
  const startDate = parsed.params?.startDate ?? '';
  const endDate = parsed.params?.endDate ?? '';
  const roomCount = parsed.params?.roomCount ?? 0;
  const page = parsed.params?.page ?? 0;
  const size = parsed.params?.size ?? DEFAULT_PAGE_SIZE;
  const hasValidParams = parsed.params !== null;

  useEffect(() => {
    setSelectedAmenities([]);
  }, [city, startDate, endDate, roomCount, page]);

  useEffect(() => {
    if (!hasValidParams) {
      setResults(null);
      setError(null);
      setIsLoading(false);
      return;
    }

    let isCancelled = false;
    setIsLoading(true);
    setError(null);

    async function fetchResults() {
      try {
        const data = await searchHotels({
          city,
          startDate,
          endDate,
          roomCount,
          page,
          size,
        });
        if (!isCancelled) {
          setResults(data);
        }
      } catch (err) {
        if (!isCancelled) {
          if (err instanceof ApiRequestError) {
            setError(err.message);
          } else {
            setError('Failed to search hotels. Please try again.');
          }
          setResults(null);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    void fetchResults();

    return () => {
      isCancelled = true;
    };
  }, [
    hasValidParams,
    city,
    startDate,
    endDate,
    roomCount,
    page,
    size,
    retryCounter,
  ]);

  const availableAmenities = useMemo(() => {
    if (!results) return [];
    const seen = new Set<string>();
    for (const item of results.content) {
      for (const amenity of item.hotel.amenities ?? []) {
        const trimmed = amenity?.trim();
        if (trimmed) seen.add(trimmed);
      }
    }
    return Array.from(seen).sort((a, b) => a.localeCompare(b)).slice(0, 10);
  }, [results]);

  const filteredAndSorted = useMemo(() => {
    if (!results) return [];

    const filtered = results.content.filter((item) => {
      if (maxPrice !== null && item.price > maxPrice) {
        return false;
      }
      if (activeOnly && !item.hotel.active) {
        return false;
      }
      if (selectedAmenities.length > 0) {
        const hotelAmenities = new Set(
          (item.hotel.amenities ?? []).map((a) => a.trim().toLowerCase()),
        );
        for (const required of selectedAmenities) {
          if (!hotelAmenities.has(required.toLowerCase())) {
            return false;
          }
        }
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      return [...filtered].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price_desc') {
      return [...filtered].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'name_asc') {
      return [...filtered].sort((a, b) =>
        a.hotel.name.localeCompare(b.hotel.name),
      );
    }
    return filtered;
  }, [results, maxPrice, activeOnly, selectedAmenities, sortBy]);

  const hasActiveFilters =
    maxPrice !== null ||
    activeOnly ||
    selectedAmenities.length > 0 ||
    sortBy !== 'default';

  function resetFilters() {
    setMaxPrice(null);
    setActiveOnly(false);
    setSelectedAmenities([]);
    setSortBy('default');
  }

  function toggleAmenity(amenity: string) {
    setSelectedAmenities((prev) =>
      prev.includes(amenity)
        ? prev.filter((item) => item !== amenity)
        : [...prev, amenity],
    );
  }

  function handleSearch(values: HotelSearchValidationInput) {
    const nextParams = buildSearchQueryParams({
      ...values,
      page: 0,
      size: parsed.params?.size ?? DEFAULT_PAGE_SIZE,
    });
    setSearchParams(nextParams);
  }

  function handleQuickCity(targetCity: string) {
    const today = getTodayDateString();
    handleSearch({
      city: targetCity,
      startDate: today,
      endDate: addDaysToDateString(today, 2),
      roomCount: 1,
    });
  }

  function handlePageChange(nextPage: number) {
    if (!parsed.params) {
      return;
    }
    const nextParams = buildSearchQueryParams({
      ...parsed.params,
      page: nextPage,
    });
    setSearchParams(nextParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const initialFormValues = useMemo(
    () => ({
      city: searchParams.get('city') ?? '',
      startDate: searchParams.get('startDate') ?? undefined,
      endDate: searchParams.get('endDate') ?? undefined,
      roomCount: searchParams.get('roomCount')
        ? Number(searchParams.get('roomCount'))
        : undefined,
    }),
    [searchParams],
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <HotelSearchForm
          initialValues={initialFormValues}
          onSearch={handleSearch}
          variant="compact"
        />
      </div>

      {!parsed.hasAnyParam && (
        <div className="rounded-[2rem] border border-[var(--se-border)] bg-[var(--se-surface)] px-6 py-16 text-center shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--se-brand)]">
            Explore stays
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold text-[var(--se-text)]">
            Where would you like to wake up?
          </h1>
          <p className="mx-auto mt-2.5 max-w-md text-sm leading-6 text-[var(--se-text-muted)]">
            Enter a city, dates, and room count above — or jump straight into
            one of our popular destinations.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-2.5">
            {FEATURED_DESTINATIONS.map((dest) => (
              <button
                key={dest.city}
                type="button"
                onClick={() => handleQuickCity(dest.city)}
                className="btn-press rounded-full border border-[var(--se-border)] bg-[var(--se-surface-soft)] px-4 py-2 text-sm font-medium text-[var(--se-text)] hover:border-[var(--se-brand)] hover:bg-[var(--se-brand-soft)] hover:text-[var(--se-brand)]"
              >
                {dest.city}
              </button>
            ))}
          </div>
        </div>
      )}

      {parsed.error && <Alert variant="error">{parsed.error}</Alert>}

      {hasValidParams && isLoading && (
        <section aria-busy="true" aria-label="Loading hotel results">
          <div className="mb-6 h-8 w-64 animate-pulse rounded-xl bg-[var(--se-surface-soft)]" />
          <div className="mb-6 h-16 w-full animate-pulse rounded-2xl bg-[var(--se-surface-soft)]" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <HotelCardSkeleton key={index} />
            ))}
          </div>
        </section>
      )}

      {hasValidParams && !isLoading && error && (
        <div className="space-y-4">
          <Alert variant="error">{error}</Alert>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setRetryCounter((count) => count + 1)}
          >
            <RefreshCw className="h-4 w-4" />
            Retry search
          </Button>
        </div>
      )}

      {hasValidParams && !isLoading && !error && results && (
        <section>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-3xl font-semibold text-[var(--se-text)] sm:text-4xl">
                Stays in {city}
              </h1>
              <p className="mt-1.5 text-sm text-[var(--se-text-muted)]">
                {results.totalElements}{' '}
                {results.totalElements === 1 ? 'stay' : 'stays'} found ·{' '}
                {startDate} to {endDate} · {roomCount}{' '}
                {roomCount === 1 ? 'room' : 'rooms'}
              </p>
            </div>
            {results.totalPages > 1 && (
              <span className="rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--se-text-muted)]">
                Page {results.number + 1} of {results.totalPages}
              </span>
            )}
          </div>

          {results.content.length > 0 && (
            <div className="mb-7 rounded-3xl border border-[var(--se-border)] bg-[var(--se-surface)] p-4 shadow-xs sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 pr-1 text-xs font-semibold uppercase tracking-wider text-[var(--se-text-muted)]">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--se-brand)]" />
                    Filters
                  </span>
                  {MAX_PRICE_FILTERS.map((option) => {
                    const active = maxPrice === option.value;
                    return (
                      <button
                        key={option.label}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setMaxPrice(option.value)}
                        className={`btn-press rounded-full px-3 py-1.5 text-xs font-semibold ${
                          active
                            ? 'bg-[var(--se-brand)] text-white'
                            : 'border border-[var(--se-border)] bg-[var(--se-surface-soft)] text-[var(--se-text)] hover:border-[var(--se-brand)]/50'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setActiveOnly((prev) => !prev)}
                    aria-pressed={activeOnly}
                    className={`btn-press rounded-full px-3 py-1.5 text-xs font-semibold ${
                      activeOnly
                        ? 'bg-emerald-600 text-white'
                        : 'border border-[var(--se-border)] bg-[var(--se-surface-soft)] text-[var(--se-text)] hover:border-emerald-500/60'
                    }`}
                  >
                    Available only
                  </button>
                </div>

                <div className="flex items-center gap-2.5">
                  <label
                    htmlFor="results-sort"
                    className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[var(--se-text-muted)]"
                  >
                    <ArrowUpDown className="h-3.5 w-3.5" />
                    Sort
                  </label>
                  <select
                    id="results-sort"
                    value={sortBy}
                    onChange={(event) =>
                      setSortBy(event.target.value as SortOption)
                    }
                    className="rounded-full border border-[var(--se-border)] bg-[var(--se-surface-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--se-text)] focus:border-[var(--se-brand)] focus:outline-none"
                  >
                    <option value="default">Recommended</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="name_asc">Name: A to Z</option>
                  </select>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="btn-press inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold text-[var(--se-brand)] hover:bg-[var(--se-brand-soft)]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Reset
                    </button>
                  )}
                </div>
              </div>

              {availableAmenities.length > 0 && (
                <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-[var(--se-border)] pt-3.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--se-text-muted)]">
                    Amenities:
                  </span>
                  {availableAmenities.map((amenity) => {
                    const selected = selectedAmenities.includes(amenity);
                    return (
                      <button
                        key={amenity}
                        type="button"
                        onClick={() => toggleAmenity(amenity)}
                        aria-pressed={selected}
                        className={`btn-press rounded-full px-2.5 py-1 text-xs font-medium ${
                          selected
                            ? 'bg-[var(--se-text)] text-[var(--se-bg)]'
                            : 'border border-[var(--se-border)] bg-transparent text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]'
                        }`}
                      >
                        {amenity}
                      </button>
                    );
                  })}
                </div>
              )}

              <p
                role="status"
                aria-atomic="true"
                className="mt-3 text-[11px] text-[var(--se-text-muted)]"
              >
                Showing {filteredAndSorted.length} of {results.content.length}{' '}
                stays on this page (filters and sorting apply to the current
                page).
              </p>
            </div>
          )}

          {results.content.length === 0 ? (
            <div className="flex flex-col items-center rounded-[2rem] border border-dashed border-[var(--se-border)] bg-[var(--se-surface)] px-6 py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--se-surface-soft)] text-[var(--se-text-muted)]">
                <SearchX className="h-6 w-6" />
              </div>
              <h2 className="font-display mt-4 text-2xl font-semibold text-[var(--se-text)]">
                No stays available
              </h2>
              <p className="mt-2 max-w-md text-sm text-[var(--se-text-muted)]">
                We couldn&apos;t find any properties matching {city} for{' '}
                {startDate} to {endDate} with {roomCount}{' '}
                {roomCount === 1 ? 'room' : 'rooms'}. Try adjusting your dates
                or exploring another city.
              </p>
            </div>
          ) : filteredAndSorted.length === 0 ? (
            <div className="flex flex-col items-center rounded-[2rem] border border-dashed border-[var(--se-border)] bg-[var(--se-surface)] px-6 py-14 text-center">
              <h2 className="font-display text-2xl font-semibold text-[var(--se-text)]">
                No stays match your filters
              </h2>
              <p className="mt-2 max-w-md text-sm text-[var(--se-text-muted)]">
                Try relaxing your price, availability, or amenity filters on
                this page.
              </p>
              <Button
                type="button"
                variant="secondary"
                className="mt-5"
                onClick={resetFilters}
              >
                <RotateCcw className="h-4 w-4" />
                Clear filters
              </Button>
            </div>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredAndSorted.map((item, index) => (
                  <div
                    key={item.hotel.id}
                    className="stagger-item flex"
                    style={{
                      animationDelay: `${Math.min(index * 35, 240)}ms`,
                    }}
                  >
                    <HotelCard
                      item={item}
                      backToSearch={location.search}
                    />
                  </div>
                ))}
              </div>

              <div className="mt-12">
                <Pagination
                  currentPage={results.number}
                  totalPages={results.totalPages}
                  onPageChange={handlePageChange}
                />
              </div>
            </>
          )}
        </section>
      )}
    </main>
  );
}
