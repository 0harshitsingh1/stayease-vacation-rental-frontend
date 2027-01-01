import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck2,
  Clock3,
  CreditCard,
  Grid2x2,
  KeyRound,
  MapPin,
  Search,
  ShieldCheck,
  Undo2,
  Wallet,
} from 'lucide-react';
import { AllDestinationsModal } from '../components/home/AllDestinationsModal';
import { Card } from '../components/common/Card';
import { Hero3DExperience } from '../components/home/Hero3DExperience';
import { ImageWithFallback } from '../components/common/ImageWithFallback';
import {
  SunsetReveal,
  SunsetStaggerGroup,
  SunsetStaggerItem,
} from '../components/common/MotionReveal';
import { Skeleton } from '../components/common/Skeleton';
import { useAuth } from '../hooks/useAuth';
import { useSmoothScroll } from '../hooks/useSmoothScroll';
import { HERO_DESTINATIONS } from '../data/destinations';
import {
  addDaysToDateString,
  buildSearchQueryParams,
  DEFAULT_PAGE_SIZE,
  DEFAULT_ROOM_COUNT,
  getTodayDateString,
  type HotelSearchValidationInput,
} from '../utils/hotelSearch';

interface PopularDestination {
  city: string;
  region: string;
  description: string;
  image: string;
  alt: string;
}

const POPULAR_DESTINATIONS: PopularDestination[] = [
  {
    city: 'Goa',
    region: 'West Coast',
    description: 'Beaches, coastal resorts, and relaxed seaside stays.',
    image: '/images/dest-goa.jpg',
    alt: 'Palm-lined sandy beach along the coast of Goa',
  },
  {
    city: 'Mumbai',
    region: 'Maharashtra',
    description: 'City hotels close to business hubs and the Arabian Sea.',
    image: '/images/dest-mumbai.jpg',
    alt: 'Coastal skyline of Mumbai glowing in evening light',
  },
  {
    city: 'Jaipur',
    region: 'Rajasthan',
    description: 'Heritage architecture and stays in the Pink City.',
    image: '/images/dest-jaipur.jpg',
    alt: 'Warm pink sandstone palace facade in Jaipur',
  },
  {
    city: 'Bengaluru',
    region: 'Karnataka',
    description: 'Modern properties suited for weekend breaks and work trips.',
    image: '/images/dest-bengaluru.jpg',
    alt: 'Grand architecture and gardens of Bengaluru',
  },
];

const WHY_FEATURES = [
  {
    icon: Wallet,
    title: 'Clear INR pricing',
    description:
      'Search results show average rates per room per night in INR, and checkout shows the exact total returned by the server.',
  },
  {
    icon: Clock3,
    title: '10-minute room hold',
    description:
      'Initializing a booking displays a live 10-minute countdown so you can enter guest details without rushing.',
  },
  {
    icon: CreditCard,
    title: 'Stripe checkout & status check',
    description:
      'Complete payment through Stripe and track automatic booking confirmation for up to 30 seconds on return.',
  },
  {
    icon: Undo2,
    title: 'Cancel confirmed bookings',
    description:
      'Cancel eligible confirmed stays directly from My Bookings with a clear refund-request confirmation dialog.',
  },
  {
    icon: KeyRound,
    title: 'In-memory session tokens',
    description:
      'Access tokens stay in memory instead of localStorage and restore automatically via HttpOnly refresh cookies.',
  },
  {
    icon: CalendarCheck2,
    title: 'URL-synced search & bookings',
    description:
      'Refresh or use the back button without losing your search filters, dates, or page number.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: Search,
    title: 'Search',
    description:
      'Enter a city, pick check-in and check-out dates, choose rooms, and browse paginated results.',
  },
  {
    step: '02',
    icon: ShieldCheck,
    title: 'Book',
    description:
      'Select a room to hold it for 10 minutes, review the server-calculated total, and add your guests.',
  },
  {
    step: '03',
    icon: CreditCard,
    title: 'Pay',
    description:
      'Pay securely on Stripe. Once confirmed, view or manage your reservation anytime in My Bookings.',
  },
];

export function HomePage() {
  useAuth();
  const { scrollTo } = useSmoothScroll();
  const navigate = useNavigate();

  const [selectedCity, setSelectedCity] = useState<string | undefined>(
    undefined,
  );
  const [focusDateSignal, setFocusDateSignal] = useState(0);
  const [isAllModalOpen, setIsAllModalOpen] = useState(false);
  const [loadedDestImages, setLoadedDestImages] = useState<Set<string>>(
    () => new Set(),
  );

  function handleSearch(values: HotelSearchValidationInput) {
    const query = buildSearchQueryParams({
      ...values,
      page: 0,
      size: DEFAULT_PAGE_SIZE,
    });
    navigate(`/hotels/search?${query.toString()}`);
  }

  function handleDestinationSearch(city: string) {
    const startDate = getTodayDateString();
    const endDate = addDaysToDateString(startDate, 1);
    const query = buildSearchQueryParams({
      city,
      startDate,
      endDate,
      roomCount: DEFAULT_ROOM_COUNT,
      page: 0,
      size: DEFAULT_PAGE_SIZE,
    });
    navigate(`/hotels/search?${query.toString()}`);
  }

  function handleDestinationPrefill(city: string) {
    setSelectedCity(city);
    setFocusDateSignal((count) => count + 1);
    scrollTo(0);
  }

  function markImageLoaded(path: string) {
    setLoadedDestImages((prev) => {
      if (prev.has(path)) return prev;
      const next = new Set(prev);
      next.add(path);
      return next;
    });
  }

  return (
    <main className="relative bg-[var(--se-bg)] text-[var(--se-text)]">
      {/* 1. Cinematic 3D Scroll Hero Experience */}
      <Hero3DExperience
        onSearch={handleSearch}
        onSelectDestination={handleDestinationSearch}
        selectedCity={selectedCity}
        focusDateSignal={focusDateSignal}
      />

      {/* Main page content sitting on crisp theme background */}
      <div className="relative z-10 bg-[var(--se-bg)]">
        {/* 2. Popular Destinations + View all 20 destinations grid trigger */}
        <section id="destinations" className="scroll-mt-20 py-10 sm:py-14 md:py-20">
          <div className="se-container">
            <SunsetReveal className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-[var(--se-text)] sm:text-3xl md:text-4xl">
                  Popular destinations
                </h2>
                <p className="mt-1.5 max-w-xl text-sm leading-6 text-[var(--se-text-muted)]">
                  Select a city to search stays, or browse all {HERO_DESTINATIONS.length} destinations.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAllModalOpen(true)}
                className="btn-press inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--se-text)] shadow-sm transition hover:border-[var(--se-brand)] hover:text-[var(--se-brand-text)]"
              >
                <Grid2x2 className="h-4 w-4 text-[var(--se-brand)]" aria-hidden="true" />
                View all {HERO_DESTINATIONS.length} destinations
              </button>
            </SunsetReveal>

            <SunsetStaggerGroup className="mt-6 grid gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
              {POPULAR_DESTINATIONS.map((destination) => {
                const isLoaded = loadedDestImages.has(destination.image);
                return (
                  <SunsetStaggerItem key={destination.city}>
                    <button
                      type="button"
                      onClick={() => handleDestinationPrefill(destination.city)}
                      className="se-card group flex h-full w-full flex-col overflow-hidden bg-[var(--se-surface)] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--se-brand)]"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--se-surface-soft)]">
                        {!isLoaded && (
                          <Skeleton className="absolute inset-0 h-full w-full rounded-none" />
                        )}
                        <ImageWithFallback
                          src={destination.image}
                          sampleKey={destination.city}
                          alt={destination.alt}
                          onLoad={() => markImageLoaded(destination.image)}
                          className={`se-card-img h-full w-full object-cover transition-opacity duration-200 ${
                            isLoaded ? 'opacity-100' : 'opacity-0'
                          }`}
                        />
                      </div>

                      <div className="flex flex-1 flex-col p-4">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display text-lg font-bold text-[var(--se-text)] transition group-hover:text-[var(--se-brand-text)]">
                            {destination.city}
                          </h3>
                          <MapPin
                            className="h-4 w-4 shrink-0 text-[var(--se-brand)]"
                            aria-hidden="true"
                          />
                        </div>
                        <p className="mt-0.5 text-xs font-medium text-[var(--se-text-muted)]">
                          {destination.region}
                        </p>
                        <p className="mt-2 text-sm leading-5 text-[var(--se-text-muted)]">
                          {destination.description}
                        </p>
                      </div>
                    </button>
                  </SunsetStaggerItem>
                );
              })}
            </SunsetStaggerGroup>
          </div>
        </section>

        {/* 4. Why StayEase */}
        <section id="why-stayease" className="scroll-mt-20 bg-[var(--se-surface-soft)] py-10 sm:py-14 md:py-20">
          <div className="se-container">
            <SunsetReveal className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold text-[var(--se-text)] sm:text-3xl md:text-4xl">
                Why StayEase
              </h2>
              <p className="mt-1.5 text-sm leading-6 text-[var(--se-text-muted)]">
                Built directly into every booking.
              </p>
            </SunsetReveal>

            <SunsetStaggerGroup className="mt-5 grid gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              {WHY_FEATURES.map(({ icon: Icon, title, description }) => (
                <SunsetStaggerItem key={title}>
                  <Card padding="md" className="h-full">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--se-brand-soft)] text-[var(--se-brand-text)]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-display mt-3 text-base font-bold text-[var(--se-text)] sm:text-lg">
                      {title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-5 text-[var(--se-text-muted)]">
                      {description}
                    </p>
                  </Card>
                </SunsetStaggerItem>
              ))}
            </SunsetStaggerGroup>
          </div>
        </section>

        {/* 5. How It Works */}
        <section id="how-it-works" className="scroll-mt-20 py-10 sm:py-14 md:py-20">
          <div className="se-container">
            <SunsetReveal className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold text-[var(--se-text)] sm:text-3xl md:text-4xl">
                How it works
              </h2>
            </SunsetReveal>

            <SunsetStaggerGroup className="mt-5 grid gap-4 sm:mt-8 md:grid-cols-3 md:gap-6">
              {HOW_IT_WORKS.map(({ step, icon: Icon, title, description }) => (
                <SunsetStaggerItem key={step}>
                  <Card padding="md" className="h-full">
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--se-brand-cta)] text-white">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="font-display tabular-nums text-2xl font-bold text-[var(--se-border)]">
                        {step}
                      </span>
                    </div>
                    <h3 className="font-display mt-4 text-lg font-bold text-[var(--se-text)] sm:text-xl">
                      {title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-5 text-[var(--se-text-muted)]">
                      {description}
                    </p>
                  </Card>
                </SunsetStaggerItem>
              ))}
            </SunsetStaggerGroup>
          </div>
        </section>

        {/* 6. Host Sign-Up Banner */}
        <section className="py-6 sm:py-12 md:py-16">
          <div className="se-container">
            <SunsetReveal>
              <div className="relative overflow-hidden rounded-2xl bg-[#0f172a] shadow-lg sm:rounded-3xl">
                <img
                  src="/images/host-banner.jpg"
                  alt="Warmly lit boutique hotel courtyard and swimming pool at dusk"
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover object-center opacity-50"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-[#0f172a]/90 via-[#0f172a]/72 to-[#0f172a]/35"
                />

                <div className="relative z-10 flex flex-col items-start justify-between gap-5 p-6 sm:p-10 lg:flex-row lg:items-center">
                  <div className="max-w-xl text-white">
                    <h2 className="font-display text-2xl font-bold sm:text-3xl">
                      Host your property on StayEase
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-white/90">
                      Sign up with the Hotel Manager role to list and manage
                      your properties.
                    </p>
                  </div>

                  <Link
                    to="/signup"
                    className="group btn-press inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-xl bg-[var(--se-brand-cta)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--se-brand-hover)]"
                  >
                    Sign up as a host
                    <ArrowRight
                      className="se-arrow-nudge h-4 w-4"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </div>
            </SunsetReveal>
          </div>
        </section>
      </div>

      {isAllModalOpen && (
        <AllDestinationsModal
          onClose={() => setIsAllModalOpen(false)}
          onSelectDestination={handleDestinationSearch}
        />
      )}
    </main>
  );
}
