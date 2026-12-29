import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Clock3,
  Landmark,
  Mountain,
  Palmtree,
  ShieldCheck,
  Sparkles,
  Trees,
  Umbrella,
  Waves,
} from 'lucide-react';
import { HotelSearchForm } from '../components/HotelSearchForm';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { useAuth } from '../context/useAuth';
import { useScrollReveal } from '../hooks/useScrollReveal';
import {
  addDaysToDateString,
  buildSearchQueryParams,
  DEFAULT_PAGE_SIZE,
  getTodayDateString,
  type HotelSearchValidationInput,
} from '../lib/hotelSearch';
import { FEATURED_DESTINATIONS, HERO_PHOTO } from '../lib/stockPhotos';

const CATEGORIES = [
  { label: 'Beachfront', city: 'Goa', icon: Umbrella },
  { label: 'Heritage', city: 'Jaipur', icon: Landmark },
  { label: 'Mountains', city: 'Manali', icon: Mountain },
  { label: 'Lakeside', city: 'Udaipur', icon: Waves },
  { label: 'City Escapes', city: 'Mumbai', icon: Building2 },
  { label: 'Riverside', city: 'Rishikesh', icon: Trees },
  { label: 'Tropical', city: 'Kochi', icon: Palmtree },
  { label: 'Boutique', city: 'Bengaluru', icon: Sparkles },
];

const PROMISES = [
  {
    icon: ShieldCheck,
    title: 'Clear INR pricing',
    description:
      'Every search displays live average rates per room per night, and checkout shows the exact server-calculated total.',
  },
  {
    icon: Clock3,
    title: '10-minute room hold',
    description:
      'Once you start a booking, your room is held with a visible countdown so you can add guests at your own pace.',
  },
  {
    icon: Sparkles,
    title: 'Seamless Stripe checkout',
    description:
      'Complete payment securely, verify confirmation automatically, and manage confirmed stays from My Bookings.',
  },
];

export function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const destinationsReveal = useScrollReveal<HTMLElement>();
  const promisesReveal = useScrollReveal<HTMLElement>();
  const ctaReveal = useScrollReveal<HTMLElement>();

  function goToCitySearch(city: string) {
    const startDate = getTodayDateString();
    const endDate = addDaysToDateString(startDate, 2);
    const query = buildSearchQueryParams({
      city,
      startDate,
      endDate,
      roomCount: 1,
      page: 0,
      size: DEFAULT_PAGE_SIZE,
    });
    navigate(`/hotels/search?${query.toString()}`);
  }

  function handleSearch(values: HotelSearchValidationInput) {
    const query = buildSearchQueryParams({
      ...values,
      page: 0,
      size: DEFAULT_PAGE_SIZE,
    });
    navigate(`/hotels/search?${query.toString()}`);
  }

  function buildCityHref(city: string): string {
    const startDate = getTodayDateString();
    const endDate = addDaysToDateString(startDate, 2);
    const query = buildSearchQueryParams({
      city,
      startDate,
      endDate,
      roomCount: 1,
      page: 0,
      size: DEFAULT_PAGE_SIZE,
    });
    return `/hotels/search?${query.toString()}`;
  }

  return (
    <main>
      {/* Hero */}
      <section className="relative mx-auto max-w-7xl px-4 pt-5 sm:px-6 sm:pt-7 lg:px-8">
        <div className="relative min-h-[500px] rounded-[2rem] border border-[var(--se-border)] bg-[#231B1B] shadow-xl sm:min-h-[540px] lg:min-h-[560px]">
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2rem]">
            <img
              src={HERO_PHOTO.url}
              alt={HERO_PHOTO.alt}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#1a1313]/90 via-[#1a1313]/45 to-[#1a1313]/25"
            />
          </div>

          <div className="relative z-10 flex min-h-[500px] flex-col justify-between p-6 sm:min-h-[540px] sm:p-10 lg:min-h-[560px] lg:p-14">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/25 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-[#ff8a9b]" />
                Curated boutique stays across India
              </span>
            </div>

            <div className="mt-10 space-y-6 lg:space-y-8">
              <div className="max-w-2xl">
                <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
                  {isAuthenticated && user
                    ? `Where to next, ${user.name.split(' ')[0]}?`
                    : 'Stays that feel effortlessly yours.'}
                </h1>
                <p className="mt-4 max-w-xl text-base leading-7 text-white/85 sm:text-lg">
                  Discover coastal villas, heritage havelis, and serene mountain
                  retreats with transparent INR pricing and instant online
                  booking.
                </p>
              </div>

              <div className="max-w-5xl">
                <HotelSearchForm onSearch={handleSearch} variant="hero" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories strip */}
      <section
        aria-label="Browse by vibe"
        className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8"
      >
        <div className="no-scrollbar flex items-center gap-3 overflow-x-auto pb-2">
          {CATEGORIES.map(({ label, city, icon: Icon }) => (
            <button
              key={label}
              type="button"
              onClick={() => goToCitySearch(city)}
              className="btn-press group flex shrink-0 items-center gap-2.5 rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] px-4 py-2.5 text-sm font-medium text-[var(--se-text)] shadow-xs hover:border-[var(--se-brand)]/60 hover:bg-[var(--se-brand-soft)] hover:text-[var(--se-brand)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--se-brand)]"
            >
              <Icon className="h-4 w-4 text-[var(--se-text-muted)] transition group-hover:text-[var(--se-brand)]" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Featured destinations */}
      <section
        ref={destinationsReveal.ref}
        className={`reveal mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8 ${
          destinationsReveal.isVisible ? 'reveal-visible' : ''
        }`}
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--se-brand)]">
              Featured destinations
            </p>
            <h2 className="font-display mt-1.5 text-3xl font-semibold text-[var(--se-text)] sm:text-4xl">
              Places worth waking up for
            </h2>
          </div>

          <Link
            to="/hotels/search"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] px-4 py-2 text-sm font-semibold text-[var(--se-text)] transition hover:border-[var(--se-brand)] hover:text-[var(--se-brand)]"
          >
            Explore all stays
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURED_DESTINATIONS.map((destination) => (
            <Link
              key={destination.city}
              to={buildCityHref(destination.city)}
              className="se-card group flex flex-col overflow-hidden rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--se-brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--se-bg)]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--se-surface-soft)]">
                <ImageWithFallback
                  src={destination.photoUrl}
                  alt={destination.photoAlt}
                  className="se-card-img h-full w-full"
                />
                <span className="absolute left-4 top-4 rounded-full bg-black/45 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                  {destination.region}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-2xl font-semibold text-[var(--se-text)] transition group-hover:text-[var(--se-brand)]">
                    {destination.city}
                  </h3>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--se-surface-soft)] text-[var(--se-text)] transition group-hover:bg-[var(--se-brand)] group-hover:text-white">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-6 text-[var(--se-text-muted)]">
                  {destination.tagline}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Why StayEase */}
      <section
        ref={promisesReveal.ref}
        className={`reveal mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8 ${
          promisesReveal.isVisible ? 'reveal-visible' : ''
        }`}
      >
        <div className="rounded-[2rem] border border-[var(--se-border)] bg-[var(--se-surface-soft)] p-7 sm:p-12">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--se-brand)]">
              Thoughtfully built
            </p>
            <h2 className="font-display mt-2 text-3xl font-semibold text-[var(--se-text)] sm:text-4xl">
              Travel booking without the guesswork
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {PROMISES.map(({ icon: Icon, title, description }, index) => (
              <div
                key={title}
                className="rounded-2xl border border-[var(--se-border)] bg-[var(--se-surface)] p-6 shadow-xs se-glass"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--se-brand-soft)] text-[var(--se-brand)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="font-display tabular-nums text-2xl font-semibold text-[var(--se-border)]">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="font-display mt-5 text-xl font-semibold text-[var(--se-text)]">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[var(--se-text-muted)]">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Split Band (inspired by boutique guesthouse art direction) */}
      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-[2rem] border border-[var(--se-border)] bg-[var(--se-surface-soft)] lg:grid-cols-2">
          <div className="aspect-[4/3] w-full overflow-hidden bg-[var(--se-surface)] lg:aspect-auto lg:min-h-[420px]">
            <ImageWithFallback
              src="https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1400&q=80"
              alt="Serene boutique resort infinity pool framed by warm stone and tropical palms"
              className="h-full w-full"
            />
          </div>
          <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-14">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--se-brand)]">
              Slow travel, elevated
            </p>
            <h2 className="font-display mt-3 text-3xl font-semibold leading-tight text-[var(--se-text)] sm:text-4xl">
              From sunlit courtyards to serene coastal villas
            </h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-[var(--se-text-muted)] sm:text-base">
              Pick your dates, choose a room that fits your rhythm, and check
              out with transparent INR pricing returned directly from each
              property.
            </p>
            <div className="mt-7">
              <Link
                to="/hotels/search"
                className="btn-press inline-flex items-center gap-2 rounded-full bg-[var(--se-text)] px-6 py-3 text-sm font-semibold text-[var(--se-bg)] hover:opacity-90"
              >
                Browse destinations
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial CTA banner */}
      <section
        ref={ctaReveal.ref}
        className={`reveal mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8 ${
          ctaReveal.isVisible ? 'reveal-visible' : ''
        }`}
      >
        <div className="flex flex-col items-start justify-between gap-6 rounded-[2rem] border border-[var(--se-border)] bg-[var(--se-surface)] p-8 shadow-sm sm:p-12 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl font-semibold text-[var(--se-text)]">
              {isAuthenticated
                ? 'Ready for your next escape?'
                : 'Create your StayEase account'}
            </h2>
            <p className="mt-2.5 text-sm leading-6 text-[var(--se-text-muted)] sm:text-base">
              {isAuthenticated
                ? 'Review upcoming reservations, check booking statuses, or explore stays across new destinations.'
                : 'Sign up in seconds to reserve rooms, add guest details, and manage all your confirmed bookings in one place.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isAuthenticated ? (
              <>
                <Link
                  to="/my-bookings"
                  className="btn-press inline-flex items-center gap-2 rounded-full bg-[var(--se-brand)] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[var(--se-brand-hover)]"
                >
                  My Bookings
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/profile"
                  className="btn-press rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] px-6 py-3 text-sm font-semibold text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]"
                >
                  View profile
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/signup"
                  className="btn-press inline-flex items-center gap-2 rounded-full bg-[var(--se-brand)] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[var(--se-brand-hover)]"
                >
                  Get started
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="btn-press rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] px-6 py-3 text-sm font-semibold text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]"
                >
                  Log in
                </Link>
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
