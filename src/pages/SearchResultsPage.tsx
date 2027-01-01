import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import {
  ArrowUpDown,
  RefreshCw,
  RotateCcw,
  SearchX,
  SlidersHorizontal,
} from 'lucide-react';
import { searchHotels } from '../services/hotels';
import { Alert } from '../components/common/Alert';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { ExploreBannerSlider } from '../components/explore/ExploreBannerSlider';
import { ExploreDiscoverySections } from '../components/explore/ExploreDiscoverySections';
import { HotelCard } from '../components/hotel/HotelCard';
import { HotelSearchForm } from '../components/hotel/HotelSearchForm';
import { Pagination } from '../components/common/Pagination';
import { Skeleton } from '../components/common/Skeleton';
import { useTheme } from '../hooks/useTheme';
import {
  getAlternateCityNames,
  normalizeCityName,
} from '../utils/citySearch';
import {
  addDaysToDateString,
  buildSearchQueryParams,
  DEFAULT_PAGE_SIZE,
  formatDisplayDate,
  getTodayDateString,
  parseSearchQueryParams,
  type HotelSearchValidationInput,
} from '../utils/hotelSearch';
import { ApiRequestError } from '../types/api';
import type { HotelSearchResponse } from '../types/hotel';

type SortOption = 'default' | 'price_asc' | 'price_desc' | 'name_asc';

const QUICK_FALLBACK_CITIES = ['Goa', 'Mumbai', 'Jaipur', 'Bengaluru'];

const MAX_PRICE_FILTERS: { label: string; value: number | null }[] = [
  { label: 'Any price', value: null },
  { label: 'Under ₹3,000', value: 3000 },
  { label: 'Under ₹6,000', value: 6000 },
  { label: 'Under ₹10,000', value: 10000 },
];

function HotelCardSkeleton() {
  return (
    <Card padding="none" className="overflow-hidden">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-1/3" />
        <div className="flex gap-1.5 pt-1">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-14 rounded-full" />
        </div>
        <div className="border-t border-[var(--se-border)] pt-4">
          <Skeleton className="h-6 w-1/2" />
        </div>
      </div>
    </Card>
  );
}

export function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const { theme } = useTheme();
  const resultsRef = useRef<HTMLDivElement | null>(null);

  const parsed = useMemo(
    () => parseSearchQueryParams(searchParams),
    [searchParams],
  );

  const [results, setResults] = useState<HotelSearchResponse | null>(null);
  const [matchedCityLabel, setMatchedCityLabel] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryCounter, setRetryCounter] = useState(0);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Client-side filter & sort controls over the currently loaded page
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);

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
    setMatchedCityLabel(null);

    async function fetchResults() {
      try {
        const canonicalCity = normalizeCityName(city);
        const primary = await searchHotels({
          city: canonicalCity,
          startDate,
          endDate,
          roomCount,
          page,
          size,
        });

        // If primary spelling returned 0 results, check common DB alternate spelling
        if (primary.content.length === 0) {
          const alternates = getAlternateCityNames(canonicalCity);
          for (const altCity of alternates) {
            if (isCancelled) return;
            const altData = await searchHotels({
              city: altCity,
              startDate,
              endDate,
              roomCount,
              page,
              size,
            });
            if (altData.content.length > 0) {
              if (!isCancelled) {
                setResults(altData);
                setMatchedCityLabel(altCity);
              }
              return;
            }
          }
        }

        if (!isCancelled) {
          setResults(primary);
          setMatchedCityLabel(
            canonicalCity !== city ? canonicalCity : null,
          );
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
  }, [results, maxPrice, selectedAmenities, sortBy]);

  const activeFilterCount =
    (maxPrice !== null ? 1 : 0) +
    selectedAmenities.length +
    (sortBy !== 'default' ? 1 : 0);
  const hasActiveFilters = activeFilterCount > 0;

  function resetFilters() {
    setMaxPrice(null);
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

  function scrollToResults() {
    window.setTimeout(() => {
      resultsRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 60);
  }

  function handleSearch(values: HotelSearchValidationInput) {
    const nextParams = buildSearchQueryParams({
      ...values,
      page: 0,
      size: parsed.params?.size ?? DEFAULT_PAGE_SIZE,
    });
    setSearchParams(nextParams);
    scrollToResults();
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
    scrollToResults();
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
    <div className="min-h-[calc(100vh-72px)] overflow-x-clip bg-[var(--se-bg)]">
      {/* 1. Banner slider (~380px high on desktop) */}
      <ExploreBannerSlider />

      {/* 2. Large modern booking bar overlapping the bottom edge of the banner */}
      <div className="relative z-30 -mt-9 px-3 sm:px-5 md:sticky md:top-[82px] md:-mt-11 lg:px-6">
        <div className="mx-auto max-w-[1180px]">
          <HotelSearchForm
            initialValues={initialFormValues}
            onSearch={handleSearch}
            variant="hero"
            size="large"
            glass={theme === 'dark'}
            lightGlass={theme === 'light'}
            isLoading={isLoading}
          />
        </div>
      </div>

      <main className="se-container pb-12 pt-7 sm:pt-10">
        {parsed.error && (
          <div className="mb-6">
            <Alert variant="error">{parsed.error}</Alert>
          </div>
        )}

        {/* Results appear DIRECTLY below the search bar */}
        <div ref={resultsRef} className="scroll-mt-[192px]">
          {hasValidParams && isLoading && (
            <section
              aria-busy="true"
              aria-label="Loading hotel results"
              className="mb-12"
            >
              <div className="mb-6 space-y-2">
                <Skeleton className="h-9 w-64" />
                <Skeleton className="h-4 w-80 max-w-full" />
              </div>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }, (_, index) => (
                  <HotelCardSkeleton key={index} />
                ))}
              </div>
            </section>
          )}

          {hasValidParams && !isLoading && error && (
            <Card padding="lg" className="mb-12 space-y-4">
              <Alert variant="error">{error}</Alert>
              <div>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setRetryCounter((count) => count + 1)}
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  Retry search
                </Button>
              </div>
            </Card>
          )}

          {hasValidParams && !isLoading && !error && results && (
            <section className="page-enter mb-12">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-display text-2xl font-bold text-[var(--se-text)] sm:text-3xl">
                    Stays in{' '}
                    <span
                      className="font-normal italic text-[var(--se-brand)]"
                      style={{
                        fontFamily: 'var(--font-serif-italic)',
                        fontSize: '1.16em',
                      }}
                    >
                      {city}
                    </span>
                  </h2>
                  <p className="tabular-nums mt-1 text-sm text-[var(--se-text-muted)]">
                    {results.totalElements}{' '}
                    {results.totalElements === 1 ? 'stay' : 'stays'} ·{' '}
                    {formatDisplayDate(startDate)} – {formatDisplayDate(endDate)}
                    {results.totalPages > 1
                      ? ` · Page ${results.number + 1} of ${results.totalPages}`
                      : ''}
                  </p>
                  {matchedCityLabel && matchedCityLabel !== city && (
                    <p className="mt-1 text-xs font-medium text-[var(--se-brand-text)]">
                      Showing stays listed under {matchedCityLabel}.
                    </p>
                  )}
                </div>

                {results.content.length > 0 && (
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setIsFilterOpen((prev) => !prev)}
                    aria-expanded={isFilterOpen}
                    className="min-h-[44px] shrink-0"
                  >
                    <SlidersHorizontal
                      className="h-4 w-4 text-[var(--se-brand)]"
                      aria-hidden="true"
                    />
                    Filter &amp; sort
                    {activeFilterCount > 0 && (
                      <Badge
                        variant="brand"
                        className="tabular-nums ml-1 px-2 py-0.5"
                      >
                        {activeFilterCount}
                      </Badge>
                    )}
                  </Button>
                )}
              </div>

              {results.content.length > 0 && (
                <div
                  data-open={isFilterOpen}
                  aria-hidden={!isFilterOpen}
                  className="se-collapse"
                >
                  <div className="se-collapse-inner">
                    <Card padding="md" className="mb-6 space-y-4">
                      <div>
                        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--se-text-muted)]">
                          Price per night
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {MAX_PRICE_FILTERS.map((option) => {
                            const active = maxPrice === option.value;
                            return (
                              <button
                                key={option.label}
                                type="button"
                                aria-pressed={active}
                                onClick={() => setMaxPrice(option.value)}
                                className={`btn-press min-h-[44px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition md:min-h-[40px] ${
                                  active
                                    ? 'bg-[var(--se-brand-cta)] text-white'
                                    : 'border border-[var(--se-border)] bg-[var(--se-surface-soft)] text-[var(--se-text)] hover:border-[var(--se-brand)]/50'
                                }`}
                              >
                                {option.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="results-sort"
                          className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--se-text-muted)]"
                        >
                          <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                          Sort (this page only)
                        </label>
                        <select
                          id="results-sort"
                          value={sortBy}
                          onChange={(event) =>
                            setSortBy(event.target.value as SortOption)
                          }
                          className="block min-h-[44px] w-full rounded-xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] px-3.5 py-2 text-base font-medium text-[var(--se-text)] focus:border-[var(--se-brand)] focus:outline-none sm:max-w-xs md:text-sm"
                        >
                          <option value="default">Recommended</option>
                          <option value="price_asc">Price: Low to High</option>
                          <option value="price_desc">Price: High to Low</option>
                          <option value="name_asc">Name: A to Z</option>
                        </select>
                      </div>

                      {availableAmenities.length > 0 && (
                        <div>
                          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--se-text-muted)]">
                            Amenities
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {availableAmenities.map((amenity) => {
                              const selected = selectedAmenities.includes(amenity);
                              return (
                                <button
                                  key={amenity}
                                  type="button"
                                  onClick={() => toggleAmenity(amenity)}
                                  aria-pressed={selected}
                                  className={`btn-press min-h-[44px] rounded-full px-3.5 py-1 text-xs font-medium transition md:min-h-[38px] md:px-3 ${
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
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--se-border)] pt-3">
                        <p
                          role="status"
                          aria-atomic="true"
                          className="text-xs text-[var(--se-text-muted)]"
                        >
                          Showing {filteredAndSorted.length} of{' '}
                          {results.content.length} stays (current page only).
                        </p>
                        {hasActiveFilters && (
                          <button
                            type="button"
                            onClick={resetFilters}
                            className="btn-press inline-flex min-h-[40px] items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-[var(--se-brand-text)] hover:bg-[var(--se-brand-soft)]"
                          >
                            <RotateCcw className="h-3 w-3" aria-hidden="true" />
                            Reset
                          </button>
                        )}
                      </div>
                    </Card>
                  </div>
                </div>
              )}

              {results.content.length === 0 ? (
                <Card
                  padding="lg"
                  className="flex flex-col items-center border-dashed py-14 text-center"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--se-brand-soft)] text-[var(--se-brand-text)]">
                    <SearchX className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="font-display mt-4 text-2xl font-bold text-[var(--se-text)]">
                    No stays found in {city}
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-6 text-[var(--se-text-muted)]">
                    No properties matched {formatDisplayDate(startDate)} –{' '}
                    {formatDisplayDate(endDate)} for {roomCount}{' '}
                    {roomCount === 1 ? 'room' : 'rooms'}. Try different dates or
                    pick another city below.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-2">
                    {QUICK_FALLBACK_CITIES.filter(
                      (dest) => dest.toLowerCase() !== city.toLowerCase(),
                    ).map((dest) => (
                      <Button
                        key={dest}
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => handleQuickCity(dest)}
                      >
                        Try {dest}
                      </Button>
                    ))}
                  </div>
                </Card>
              ) : filteredAndSorted.length === 0 ? (
                <Card
                  padding="lg"
                  className="flex flex-col items-center border-dashed py-14 text-center"
                >
                  <h3 className="font-display text-2xl font-bold text-[var(--se-text)]">
                    No stays match your filters
                  </h3>
                  <p className="mt-2 max-w-md text-sm text-[var(--se-text-muted)]">
                    Try clearing your price or amenity filters for this page.
                  </p>
                  <Button
                    type="button"
                    variant="secondary"
                    className="mt-5"
                    onClick={resetFilters}
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Clear filters
                  </Button>
                </Card>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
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

                  <div className="mt-10">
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
        </div>

        {/* 3. Popular destinations, 4. Choose your kind of trip, 5. How booking works */}
        <ExploreDiscoverySections onSelectCity={handleQuickCity} />
      </main>
    </div>
  );
}
