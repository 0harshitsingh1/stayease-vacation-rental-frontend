import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, MapPin, RotateCcw, Search, X } from 'lucide-react';
import {
  INDIAN_STATES_AND_UTS,
  STATE_REGION_FILTERS,
  type IndianStateDestination,
  type StateRegion,
} from '../data/indianStates';

type TypeFilter = 'all' | 'state' | 'ut';

function StateCard({ item }: { item: IndianStateDestination }) {
  return (
    <Link
      to={`/destinations/${item.slug}`}
      aria-label={`Discover ${item.name} — famous for ${item.famousPlace}`}
      className="group relative flex aspect-[4/3] w-full flex-col justify-end overflow-hidden rounded-2xl border border-[var(--se-border)] bg-[#0f172a] shadow-[var(--se-shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--se-brand)]/50 hover:shadow-[var(--se-shadow-card-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8475f] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--se-bg)]"
    >
      <img
        src={item.image}
        alt={item.alt}
        loading="lazy"
        decoding="async"
        style={{ objectPosition: item.objectPosition ?? 'center center' }}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
      />

      {/* Subtle gradient scrim keeping state name & landmark razor-sharp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090d16]/90 via-[#090d16]/28 to-transparent transition-opacity duration-300 group-hover:from-[#090d16]/95"
      />

      {/* Top badges */}
      <div className="absolute inset-x-3.5 top-3.5 z-10 flex items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-full border border-white/20 bg-[#0f172a]/55 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white/95 backdrop-blur-md">
          {item.region}
        </span>
        {item.type === 'ut' && (
          <span className="inline-flex items-center rounded-full border border-violet-300/35 bg-violet-600/70 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
            UT
          </span>
        )}
      </div>

      {/* Bottom State Name + Famous Place */}
      <div className="relative z-10 p-4 text-left sm:p-5">
        <h3 className="font-modern text-lg font-bold leading-tight tracking-[-0.02em] text-white drop-shadow sm:text-xl">
          {item.name}
        </h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-white/90 sm:text-[13px]">
          <MapPin
            className="h-3.5 w-3.5 shrink-0 text-[#ff7a92]"
            aria-hidden="true"
          />
          <span className="truncate">{item.famousPlace}</span>
        </p>
        <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#ff9eb0] opacity-90 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-white group-hover:opacity-100">
          Explore {item.type === 'ut' ? 'territory' : 'state'}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}

export function DestinationsPage() {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [regionFilter, setRegionFilter] = useState<'All' | StateRegion>('All');

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INDIAN_STATES_AND_UTS.filter((item) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (regionFilter !== 'All' && item.region !== regionFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.famousPlace.toLowerCase().includes(q) ||
        item.searchCity.toLowerCase().includes(q) ||
        item.region.toLowerCase().includes(q)
      );
    });
  }, [query, typeFilter, regionFilter]);

  const statesList = useMemo(
    () => filteredItems.filter((item) => item.type === 'state'),
    [filteredItems],
  );
  const utsList = useMemo(
    () => filteredItems.filter((item) => item.type === 'ut'),
    [filteredItems],
  );

  const hasFilters =
    query.trim().length > 0 || typeFilter !== 'all' || regionFilter !== 'All';

  function resetFilters() {
    setQuery('');
    setTypeFilter('all');
    setRegionFilter('All');
  }

  return (
    <div className="min-h-[calc(100vh-72px)] bg-[var(--se-bg)]">
      {/* Header Banner */}
      <section className="relative overflow-hidden border-b border-[var(--se-border)] bg-gradient-to-br from-[#121629] via-[#1b1834] to-[#0f172a] py-12 text-white sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#ff4d6d]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-[#7c3aed]/22 blur-3xl"
        />

        <div className="se-container relative z-10 mx-auto max-w-[1320px] text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white/95 backdrop-blur-md">
            <Compass className="h-3.5 w-3.5 text-[#ff8fab]" aria-hidden="true" />
            28 States &amp; 8 Union Territories
          </span>

          <h1 className="font-modern mt-4 text-[clamp(2rem,5vw,3.5rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white">
            Explore every state in{' '}
            <span
              className="inline-block bg-gradient-to-r from-[#ff9eb0] via-[#ffd0a6] to-[#c4b5fd] bg-clip-text pr-1.5 font-normal italic text-transparent"
              style={{
                fontFamily: 'var(--font-serif-italic)',
                fontSize: '1.16em',
              }}
            >
              India
            </span>
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-white/85 sm:text-base">
            Pick a state or union territory to discover its most iconic landmark and search stays nearby.
          </p>

          {/* Search Bar */}
          <div className="mx-auto mt-7 max-w-xl">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#ff8fab]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search state or famous place..."
                aria-label="Filter states and famous places"
                className="font-modern block min-h-[52px] w-full rounded-full border border-white/20 bg-white/12 pl-12 pr-11 text-base text-white placeholder:text-white/60 backdrop-blur-xl transition focus:border-[#ff8fab] focus:bg-white/16 focus:outline-none focus:ring-2 focus:ring-[#ff4d6d]/35 sm:text-sm"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-white/75 transition hover:bg-white/15 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Grid & Filters */}
      <main className="se-container page-enter mx-auto max-w-[1320px] py-8 sm:py-10">
        {/* Type & Region Filters */}
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="group"
            aria-label="Filter by category"
            className="flex flex-wrap items-center gap-2"
          >
            {(
              [
                { id: 'all', label: 'All (36)' },
                { id: 'state', label: 'States (28)' },
                { id: 'ut', label: 'Union Territories (8)' },
              ] as const
            ).map((tab) => {
              const active = typeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTypeFilter(tab.id)}
                  className={`btn-press min-h-[42px] rounded-full px-4 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? 'bg-gradient-to-r from-[#ff4d6d] to-[#7c3aed] text-white shadow-md'
                      : 'border border-[var(--se-border)] bg-[var(--se-surface)] text-[var(--se-text)] hover:border-[var(--se-brand)]/45'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Filter by region"
            className="flex gap-1.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {STATE_REGION_FILTERS.map((region) => {
              const active = regionFilter === region;
              return (
                <button
                  key={region}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setRegionFilter(region)}
                  className={`btn-press min-h-[38px] shrink-0 rounded-full px-3.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[var(--se-text)] text-[var(--se-bg)]'
                      : 'border border-[var(--se-border)] bg-[var(--se-surface-soft)] text-[var(--se-text-muted)] hover:text-[var(--se-text)]'
                  }`}
                >
                  {region}
                </button>
              );
            })}
          </div>
        </div>

        {/* Empty State */}
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center rounded-3xl border border-dashed border-[var(--se-border)] bg-[var(--se-surface)] px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--se-brand-soft)] text-[var(--se-brand)]">
              <Compass className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="font-modern mt-4 text-xl font-bold text-[var(--se-text)]">
              No destinations matched
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-[var(--se-text-muted)]">
              Try a different state name, landmark, or clear your filters to browse all 28 states and 8 union territories.
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="btn-press mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--se-brand-cta)] px-5 text-sm font-semibold text-white hover:bg-[var(--se-brand-hover)]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-12">
            {/* States Section */}
            {statesList.length > 0 && (
              <section aria-labelledby="states-heading">
                <div className="mb-5 flex items-baseline justify-between gap-3">
                  <h2
                    id="states-heading"
                    className="font-modern text-2xl font-bold tracking-tight text-[var(--se-text)] sm:text-3xl"
                  >
                    States of{' '}
                    <span
                      className="font-normal italic text-[var(--se-brand)]"
                      style={{
                        fontFamily: 'var(--font-serif-italic)',
                        fontSize: '1.16em',
                      }}
                    >
                      India
                    </span>
                  </h2>
                  <span className="tabular-nums text-xs font-semibold text-[var(--se-text-muted)] sm:text-sm">
                    {statesList.length} {statesList.length === 1 ? 'state' : 'states'}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {statesList.map((item) => (
                    <StateCard key={item.slug} item={item} />
                  ))}
                </div>
              </section>
            )}

            {/* Union Territories Section */}
            {utsList.length > 0 && (
              <section aria-labelledby="uts-heading">
                <div className="mb-5 flex items-baseline justify-between gap-3">
                  <h2
                    id="uts-heading"
                    className="font-modern text-2xl font-bold tracking-tight text-[var(--se-text)] sm:text-3xl"
                  >
                    Union{' '}
                    <span
                      className="font-normal italic text-[var(--se-brand)]"
                      style={{
                        fontFamily: 'var(--font-serif-italic)',
                        fontSize: '1.16em',
                      }}
                    >
                      territories
                    </span>
                  </h2>
                  <span className="tabular-nums text-xs font-semibold text-[var(--se-text-muted)] sm:text-sm">
                    {utsList.length}{' '}
                    {utsList.length === 1 ? 'territory' : 'territories'}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {utsList.map((item) => (
                    <StateCard key={item.slug} item={item} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
