import { useRef } from 'react';
import {
  ArrowRight,
  BedDouble,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  MapPin,
  Search,
} from 'lucide-react';
import {
  SunsetReveal,
  SunsetStaggerGroup,
  SunsetStaggerItem,
} from '../common/MotionReveal';

interface PopularCityCard {
  name: string;
  searchCity: string;
  region: string;
  image: string;
  alt: string;
}

const POPULAR_CITIES: PopularCityCard[] = [
  {
    name: 'Goa',
    searchCity: 'Goa',
    region: 'West Coast',
    image: '/images/cards/goa.webp',
    alt: 'Palm-lined sandy beach at sunset in Goa',
  },
  {
    name: 'Mumbai',
    searchCity: 'Mumbai',
    region: 'Maharashtra',
    image: '/images/cards/mumbai.webp',
    alt: 'Marine Drive waterfront promenade in Mumbai',
  },
  {
    name: 'Jaipur',
    searchCity: 'Jaipur',
    region: 'Rajasthan',
    image: '/images/cards/jaipur.webp',
    alt: 'Hawa Mahal rose sandstone facade in Jaipur',
  },
  {
    name: 'Bengaluru',
    searchCity: 'Bengaluru',
    region: 'Karnataka',
    image: '/images/cards/bengaluru.webp',
    alt: 'Grand architecture and gardens of Bengaluru at dusk',
  },
  {
    name: 'Udaipur',
    searchCity: 'Udaipur',
    region: 'Rajasthan',
    image: '/images/cards/udaipur.webp',
    alt: 'Historic hilltop citadel and views in Udaipur',
  },
  {
    name: 'Rishikesh',
    searchCity: 'Rishikesh',
    region: 'Uttarakhand',
    image: '/images/cards/rishikesh.webp',
    alt: 'Sacred temples and suspension bridge across the Ganga in Rishikesh',
  },
];

interface TripCategoryCard {
  id: string;
  title: string;
  accent: string;
  subtitle: string;
  image: string;
  alt: string;
  cities: { label: string; searchCity: string }[];
}

const TRIP_CATEGORIES: TripCategoryCard[] = [
  {
    id: 'beach',
    title: 'Beach',
    accent: 'salt & sunsets',
    subtitle: 'Coastal stays steps from the water.',
    image: '/images/cards/goa.webp',
    alt: 'Sunset waves along a palm-framed beach in India',
    cities: [
      { label: 'Goa', searchCity: 'Goa' },
      { label: 'Andaman', searchCity: 'Port Blair' },
      { label: 'Alleppey', searchCity: 'Alappuzha' },
    ],
  },
  {
    id: 'hills',
    title: 'Hills',
    accent: 'mist & pines',
    subtitle: 'Quiet mountain air and tea slopes.',
    image: '/images/cards/munnar.webp',
    alt: 'Misty emerald hills and tea valleys in Munnar',
    cities: [
      { label: 'Munnar', searchCity: 'Munnar' },
      { label: 'Manali', searchCity: 'Manali' },
      { label: 'Shimla', searchCity: 'Shimla' },
      { label: 'Ooty', searchCity: 'Ooty' },
    ],
  },
  {
    id: 'heritage',
    title: 'Heritage',
    accent: 'timeless stone',
    subtitle: 'Forts, ghats and royal architecture.',
    image: '/images/cards/agra.webp',
    alt: 'The Taj Mahal glowing at golden hour in Agra',
    cities: [
      { label: 'Jaipur', searchCity: 'Jaipur' },
      { label: 'Udaipur', searchCity: 'Udaipur' },
      { label: 'Agra', searchCity: 'Agra' },
      { label: 'Varanasi', searchCity: 'Varanasi' },
    ],
  },
  {
    id: 'city',
    title: 'City',
    accent: 'lights & energy',
    subtitle: 'Modern hotels near hubs and culture.',
    image: '/images/cards/delhi.webp',
    alt: 'India Gate illuminated against evening sky in New Delhi',
    cities: [
      { label: 'Mumbai', searchCity: 'Mumbai' },
      { label: 'Bengaluru', searchCity: 'Bengaluru' },
      { label: 'New Delhi', searchCity: 'New Delhi' },
    ],
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    icon: Search,
    title: 'Search',
    description:
      'Pick a city, travel dates, and room count to browse live properties with INR rates.',
  },
  {
    step: '02',
    icon: BedDouble,
    title: 'Choose your room',
    description:
      'Compare photos, capacity, and amenities — then hold your selected room for 10 minutes.',
  },
  {
    step: '03',
    icon: CreditCard,
    title: 'Pay securely',
    description:
      'Enter guest details, pay via Stripe checkout, and download your itemized PDF bill anytime.',
  },
];

interface ExploreDiscoverySectionsProps {
  onSelectCity: (city: string) => void;
}

export function ExploreDiscoverySections({
  onSelectCity,
}: ExploreDiscoverySectionsProps) {
  const sliderRef = useRef<HTMLDivElement | null>(null);

  function slideTripRow(dir: -1 | 1) {
    if (!sliderRef.current) return;
    sliderRef.current.scrollBy({
      left: dir * 320,
      behavior: 'smooth',
    });
  }

  return (
    <div className="space-y-14 py-8 sm:space-y-20 sm:py-12">
      {/* 3. Popular destinations — 6 sharp WebP photo cards */}
      <section aria-labelledby="explore-popular-heading">
        <SunsetReveal className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="explore-popular-heading"
              className="font-display text-2xl font-bold tracking-tight text-[var(--se-text)] sm:text-3xl"
            >
              Popular{' '}
              <span
                className="font-normal italic text-[var(--se-brand)]"
                style={{
                  fontFamily: 'var(--font-serif-italic)',
                  fontSize: '1.16em',
                }}
              >
                destinations
              </span>
            </h2>
            <p className="mt-1 text-sm text-[var(--se-text-muted)]">
              Pick a city card to search live stays and dates.
            </p>
          </div>
        </SunsetReveal>

        <SunsetStaggerGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {POPULAR_CITIES.map((city) => (
            <SunsetStaggerItem key={city.name}>
              <button
                type="button"
                onClick={() => onSelectCity(city.searchCity)}
                className="se-card group relative block h-[220px] w-full overflow-hidden rounded-2xl bg-[#0f172a] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--se-brand)] sm:h-[235px]"
              >
                <img
                  src={city.image}
                  alt={city.alt}
                  loading="lazy"
                  decoding="async"
                  className="se-card-img h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#090d16]/82 via-[#090d16]/18 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
                  <div>
                    <p className="inline-flex items-center gap-1 text-xs font-medium text-white/80">
                      <MapPin className="h-3.5 w-3.5 text-[#f6b394]" aria-hidden="true" />
                      {city.region}
                    </p>
                    <h3 className="font-display mt-0.5 text-2xl font-bold text-white drop-shadow">
                      {city.name}
                    </h3>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md transition group-hover:bg-[#f97316] group-hover:border-[#f97316]">
                    <ArrowRight className="se-arrow-nudge h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </button>
            </SunsetStaggerItem>
          ))}
        </SunsetStaggerGroup>
      </section>

      {/* 4. Choose your kind of trip — sliding row of Beach, Hills, Heritage, City */}
      <section aria-labelledby="explore-trip-heading">
        <SunsetReveal className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2
              id="explore-trip-heading"
              className="font-display text-2xl font-bold tracking-tight text-[var(--se-text)] sm:text-3xl"
            >
              Choose your kind of{' '}
              <span
                className="font-normal italic text-[var(--se-brand)]"
                style={{
                  fontFamily: 'var(--font-serif-italic)',
                  fontSize: '1.16em',
                }}
              >
                trip
              </span>
            </h2>
            <p className="mt-1 text-sm text-[var(--se-text-muted)]">
              Explore stays by vibe and jump straight into matching cities.
            </p>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <button
              type="button"
              onClick={() => slideTripRow(-1)}
              aria-label="Scroll trip categories left"
              className="btn-press flex h-10 w-10 items-center justify-center rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] text-[var(--se-text)] hover:border-[var(--se-brand)]"
            >
              <ChevronLeft className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => slideTripRow(1)}
              aria-label="Scroll trip categories right"
              className="btn-press flex h-10 w-10 items-center justify-center rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] text-[var(--se-text)] hover:border-[var(--se-brand)]"
            >
              <ChevronRight className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
          </div>
        </SunsetReveal>

        <div
          ref={sliderRef}
          className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:gap-5 sm:px-0"
        >
          {TRIP_CATEGORIES.map((category) => (
            <article
              key={category.id}
              className="se-card group flex w-[275px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl bg-[var(--se-surface)] sm:w-[300px] lg:w-[calc((100%-60px)/4)] lg:min-w-[260px]"
            >
              <button
                type="button"
                onClick={() => onSelectCity(category.cities[0].searchCity)}
                className="relative block aspect-[4/3] w-full overflow-hidden bg-[#0f172a] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--se-brand)]"
              >
                <img
                  src={category.image}
                  alt={category.alt}
                  loading="lazy"
                  decoding="async"
                  className="se-card-img h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#090d16]/78 via-[#090d16]/12 to-transparent"
                />
                <div className="absolute bottom-3.5 left-4 right-4">
                  <h3 className="font-display text-2xl font-bold leading-none text-white">
                    {category.title}
                  </h3>
                  <p
                    className="mt-0.5 text-lg italic text-[#f6b394]"
                    style={{ fontFamily: 'var(--font-serif-italic)' }}
                  >
                    {category.accent}
                  </p>
                </div>
              </button>

              <div className="flex flex-1 flex-col p-4">
                <p className="text-xs leading-5 text-[var(--se-text-muted)]">
                  {category.subtitle}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {category.cities.map((c) => (
                    <button
                      key={c.label}
                      type="button"
                      onClick={() => onSelectCity(c.searchCity)}
                      className="btn-press rounded-full border border-[var(--se-border)] bg-[var(--se-surface-soft)] px-3 py-1 text-xs font-semibold text-[var(--se-text)] transition hover:border-[var(--se-brand)] hover:bg-[var(--se-brand-soft)] hover:text-[var(--se-brand-text)]"
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 5. How booking works */}
      <section
        aria-labelledby="explore-how-heading"
        className="rounded-3xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] p-6 sm:p-10"
      >
        <SunsetReveal className="mb-7 max-w-xl">
          <h2
            id="explore-how-heading"
            className="font-display text-2xl font-bold tracking-tight text-[var(--se-text)] sm:text-3xl"
          >
            How booking{' '}
            <span
              className="font-normal italic text-[var(--se-brand)]"
              style={{
                fontFamily: 'var(--font-serif-italic)',
                fontSize: '1.16em',
              }}
            >
              works
            </span>
          </h2>
          <p className="mt-1.5 text-sm text-[var(--se-text-muted)]">
            Three straightforward steps from search to confirmed reservation.
          </p>
        </SunsetReveal>

        <SunsetStaggerGroup className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-3">
          {HOW_IT_WORKS_STEPS.map(({ step, icon: Icon, title, description }) => (
            <SunsetStaggerItem key={step}>
              <div className="se-card flex h-full flex-col rounded-2xl bg-[var(--se-surface)] p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--se-brand-cta)] text-white shadow-sm">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-display tabular-nums text-2xl font-bold text-[var(--se-border)]">
                    {step}
                  </span>
                </div>
                <h3 className="font-display mt-4 text-lg font-bold text-[var(--se-text)]">
                  {title}
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-[var(--se-text-muted)]">
                  {description}
                </p>
              </div>
            </SunsetStaggerItem>
          ))}
        </SunsetStaggerGroup>
      </section>
    </div>
  );
}
