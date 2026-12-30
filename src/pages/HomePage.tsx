import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck2,
  Clock3,
  CreditCard,
  KeyRound,
  MapPin,
  Search,
  ShieldCheck,
  Undo2,
  Wallet,
} from 'lucide-react';
import { Card } from '../components/Card';
import { HotelSearchForm } from '../components/HotelSearchForm';
import { ImageWithFallback } from '../components/ImageWithFallback';
import {
  SunsetReveal,
  SunsetStaggerGroup,
  SunsetStaggerItem,
} from '../components/MotionReveal';
import { Skeleton } from '../components/Skeleton';
import { SunsetScrollBackdrop } from '../components/SunsetScrollBackdrop';
import { SunsetScrollShowcase } from '../components/SunsetScrollShowcase';
import { useSmoothScroll } from '../context/useSmoothScroll';
import { useAuth } from '../context/useAuth';
import {
  buildSearchQueryParams,
  DEFAULT_PAGE_SIZE,
  type HotelSearchValidationInput,
} from '../lib/hotelSearch';
import { HERO_IMAGE } from '../lib/sampleImages';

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
  const { user, isAuthenticated } = useAuth();
  const { scrollTo } = useSmoothScroll();
  const navigate = useNavigate();

  const searchSectionRef = useRef<HTMLDivElement | null>(null);
  const [selectedCity, setSelectedCity] = useState<string | undefined>(
    undefined,
  );
  const [focusDateSignal, setFocusDateSignal] = useState(0);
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

  function handleDestinationClick(city: string) {
    setSelectedCity(city);
    setFocusDateSignal((count) => count + 1);
    if (searchSectionRef.current) {
      scrollTo(searchSectionRef.current, { offset: -120 });
    }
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
    <main className="relative">
      {/* Fixed Sunset Scroll atmospheric sky, sinking sun & top progress bar */}
      <SunsetScrollBackdrop />

      {/* 1. Framed coastal resort infinity-pool hero poster */}
      <div className="relative z-20 mx-auto max-w-[1600px] px-3 pt-3 sm:px-5 sm:pt-4 lg:px-6 lg:pt-5">
        <section
          aria-label="Find your perfect stay"
          className="se-poster-card relative flex min-h-[500px] w-full flex-col justify-end rounded-[24px] bg-[#0f172a] shadow-[0_24px_60px_-20px_rgba(15,23,42,0.45)] ring-1 ring-white/20 sm:min-h-[560px] sm:rounded-[28px] lg:min-h-[min(640px,calc(100svh-36px))] lg:rounded-[32px]"
        >
          {/* Overflow-clipped photo layer so search dropdowns extend cleanly outside */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[24px] sm:rounded-[28px] lg:rounded-[32px]">
            <div className="se-poster-img-wrap h-full w-full">
              <ImageWithFallback
                src={HERO_IMAGE.src}
                alt={HERO_IMAGE.alt}
                eager
                fetchPriority="high"
                className="se-hero-zoom h-full w-full object-cover object-center"
              />
            </div>
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0b0a12]/80 via-[#0f172a]/28 to-[#0f172a]/18"
            />
            <div
              aria-hidden="true"
              className="se-poster-sheen absolute inset-0"
            />
          </div>

          <div className="se-container relative z-20 flex flex-col items-center pb-8 pt-24 text-center sm:pb-12 sm:pt-28 lg:pb-14">
            <div className="max-w-2xl">
              <h1 className="se-hero-stagger-1 font-display text-3xl font-extrabold leading-tight tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)] sm:text-5xl">
                Find your perfect stay
              </h1>
              <p className="se-hero-stagger-2 mx-auto mt-2.5 max-w-lg text-sm leading-6 text-white/95 drop-shadow-[0_1px_8px_rgba(0,0,0,0.35)] sm:mt-3 sm:text-base">
                {isAuthenticated && user
                  ? `Welcome back, ${user.name.split(' ')[0]}. Search stays across India in INR.`
                  : 'Search curated stays across India in INR.'}
              </p>
            </div>

            <div
              ref={searchSectionRef}
              className="se-hero-stagger-3 mt-6 w-full scroll-mt-24 sm:mt-8"
            >
              <HotelSearchForm
                initialValues={
                  selectedCity !== undefined ? { city: selectedCity } : undefined
                }
                focusDateSignal={focusDateSignal}
                onSearch={handleSearch}
                variant="hero"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Sunset-transparent content wrapper sitting cleanly above the sky backdrop */}
      <div className="relative z-10">
        {/* 2. Destinations showcase */}
        <SunsetScrollShowcase onSelectDestination={handleDestinationClick} />

        {/* 3. Popular Destinations */}
        <section id="destinations" className="scroll-mt-20 py-6 sm:py-12 md:py-16">
          <div className="se-container">
            <SunsetReveal>
              <h2 className="font-display text-2xl font-bold text-white sm:text-3xl md:text-4xl">
                Popular destinations
              </h2>
              <p className="mt-1.5 max-w-xl text-sm leading-6 text-white/90">
                Select a city to fill your search.
              </p>
            </SunsetReveal>

            <SunsetStaggerGroup className="mt-5 grid gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
              {POPULAR_DESTINATIONS.map((destination) => {
                const isLoaded = loadedDestImages.has(destination.image);
                return (
                  <SunsetStaggerItem key={destination.city}>
                    <button
                      type="button"
                      onClick={() => handleDestinationClick(destination.city)}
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
        <section id="why-stayease" className="scroll-mt-20 py-6 sm:py-12 md:py-16">
          <div className="se-container">
            <SunsetReveal className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold text-white sm:text-3xl md:text-4xl">
                Why StayEase
              </h2>
              <p className="mt-1.5 text-sm leading-6 text-white/90">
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
        <section id="how-it-works" className="scroll-mt-20 py-6 sm:py-12 md:py-16">
          <div className="se-container">
            <SunsetReveal className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold text-white sm:text-3xl md:text-4xl">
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
    </main>
  );
}
