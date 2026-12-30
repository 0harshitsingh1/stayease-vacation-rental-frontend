import {
  useEffect,
  useRef,
  useState,
  type TouchEvent,
} from 'react';
import { createPortal } from 'react-dom';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Grid2x2,
  MapPin,
  Pause,
  Play,
  X,
} from 'lucide-react';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { SunsetReveal } from './MotionReveal';
import { ImageWithFallback } from './ImageWithFallback';

interface SunsetSlide {
  name: string;
  searchCity: string;
  region: string;
  tagline: string;
  image: string;
  alt: string;
  objectPosition: string;
  warmOverlay: string;
  accentColor: string;
}

interface SunsetCollection {
  id: 'heritage' | 'mountains' | 'coast-water' | 'gems';
  label: string;
  slides: SunsetSlide[];
}

const SUNSET_COLLECTIONS: SunsetCollection[] = [
  {
    id: 'heritage',
    label: 'Heritage & Gold',
    slides: [
      {
        name: 'Varanasi',
        searchCity: 'Varanasi',
        region: 'Uttar Pradesh',
        tagline: 'Sunrise boat rides on the Ganga',
        image: '/images/banner-varanasi.jpg',
        alt: 'Ancient temples, stone ghats, and wooden boats along the Ganges in Varanasi bathed in golden morning mist',
        objectPosition: 'center 35%',
        warmOverlay:
          'linear-gradient(125deg, rgba(217, 119, 6, 0.2) 0%, rgba(232, 71, 95, 0.1) 55%, rgba(15, 23, 42, 0.22) 100%)',
        accentColor: '#fbbf24',
      },
      {
        name: 'Jaisalmer',
        searchCity: 'Jaisalmer',
        region: 'Rajasthan',
        tagline: 'Golden sandstone domes in the Thar desert',
        image: '/images/banner-jaisalmer.jpg',
        alt: 'Golden sandstone domes and carved chhatris of Bada Bagh in Jaisalmer at golden hour',
        objectPosition: 'center 38%',
        warmOverlay:
          'linear-gradient(125deg, rgba(234, 88, 12, 0.18) 0%, rgba(251, 191, 36, 0.1) 55%, rgba(15, 23, 42, 0.22) 100%)',
        accentColor: '#fcd34d',
      },
      {
        name: 'Gaya',
        searchCity: 'Gaya',
        region: 'Bodh Gaya, Bihar',
        tagline: 'Sacred Mahabodhi Temple and peaceful shrines',
        image: '/images/banner-gaya.jpg',
        alt: 'Animesh Lochan Chaitya and the Mahabodhi Temple rising above lush grounds in Bodh Gaya, Bihar',
        objectPosition: 'center 30%',
        warmOverlay:
          'linear-gradient(125deg, rgba(217, 119, 6, 0.22) 0%, rgba(232, 71, 95, 0.1) 55%, rgba(15, 23, 42, 0.24) 100%)',
        accentColor: '#fde68a',
      },
      {
        name: 'Agra',
        searchCity: 'Agra',
        region: 'Uttar Pradesh',
        tagline: 'The Taj Mahal glowing in soft morning light',
        image: '/images/banner-taj-mahal.jpg',
        alt: 'The Taj Mahal framed by reflecting pools and cypress gardens in Agra',
        objectPosition: 'center 34%',
        warmOverlay:
          'linear-gradient(125deg, rgba(251, 146, 60, 0.18) 0%, rgba(232, 71, 95, 0.12) 55%, rgba(15, 23, 42, 0.22) 100%)',
        accentColor: '#fda4af',
      },
      {
        name: 'Jaipur',
        searchCity: 'Jaipur',
        region: 'Rajasthan',
        tagline: 'Terracotta facades and bustling royal bazaars',
        image: '/images/sunset-jaipur.jpg',
        alt: 'Hawa Mahal and pink sandstone architecture of Jaipur lit by warm sunlight',
        objectPosition: 'center 42%',
        warmOverlay:
          'linear-gradient(125deg, rgba(225, 29, 72, 0.18) 0%, rgba(251, 146, 60, 0.1) 55%, rgba(15, 23, 42, 0.22) 100%)',
        accentColor: '#fb7185',
      },
    ],
  },
  {
    id: 'mountains',
    label: 'Mountains & Snow',
    slides: [
      {
        name: 'Leh, Ladakh',
        searchCity: 'Leh',
        region: 'Ladakh',
        tagline: 'High-altitude palaces under crisp mountain skies',
        image: '/images/banner-ladakh.jpg',
        alt: 'Historic Leh Palace rising above Himalayan cliffs beneath bright blue skies and clouds in Ladakh',
        objectPosition: 'center 35%',
        warmOverlay:
          'linear-gradient(125deg, rgba(217, 119, 6, 0.14) 0%, rgba(37, 99, 235, 0.12) 55%, rgba(15, 23, 42, 0.22) 100%)',
        accentColor: '#93c5fd',
      },
      {
        name: 'Shimla',
        searchCity: 'Shimla',
        region: 'Himachal Pradesh',
        tagline: 'Snow-dusted pines and colonial Ridge walks',
        image: '/images/banner-shimla.jpg',
        alt: 'Snow-covered Christ Church and the Ridge in Shimla beneath blue skies and frosted deodar pines',
        objectPosition: 'center 28%',
        warmOverlay:
          'linear-gradient(125deg, rgba(251, 146, 60, 0.12) 0%, rgba(59, 130, 246, 0.14) 55%, rgba(15, 23, 42, 0.22) 100%)',
        accentColor: '#bae6fd',
      },
      {
        name: 'Manali',
        searchCity: 'Manali',
        region: 'Himachal Pradesh',
        tagline: 'Alpine peaks rising above a sea of clouds',
        image: '/images/sunset-manali.jpg',
        alt: 'Himalayan mountain ridges glowing rose-violet above clouds near Manali at twilight',
        objectPosition: 'center 42%',
        warmOverlay:
          'linear-gradient(125deg, rgba(217, 119, 6, 0.14) 0%, rgba(232, 71, 95, 0.12) 55%, rgba(15, 23, 42, 0.22) 100%)',
        accentColor: '#f0abfc',
      },
      {
        name: 'Darjeeling',
        searchCity: 'Darjeeling',
        region: 'West Bengal',
        tagline: 'Steam toy train rides through emerald tea hills',
        image: '/images/banner-darjeeling.jpg',
        alt: 'Darjeeling Himalayan Railway steam toy train curving past lush green gardens under bright clouds',
        objectPosition: 'center 48%',
        warmOverlay:
          'linear-gradient(125deg, rgba(217, 119, 6, 0.14) 0%, rgba(67, 56, 202, 0.1) 55%, rgba(15, 23, 42, 0.22) 100%)',
        accentColor: '#c4b5fd',
      },
      {
        name: 'Rishikesh',
        searchCity: 'Rishikesh',
        region: 'Uttarakhand',
        tagline: 'Riverfront temples along the turquoise Ganga',
        image: '/images/banner-rishikesh.jpg',
        alt: 'Tera Manzil Temple and bridge glowing along the turquoise Ganga River in Rishikesh',
        objectPosition: 'center 52%',
        warmOverlay:
          'linear-gradient(125deg, rgba(251, 146, 60, 0.16) 0%, rgba(13, 148, 136, 0.12) 55%, rgba(15, 23, 42, 0.22) 100%)',
        accentColor: '#5eead4',
      },
    ],
  },
  {
    id: 'coast-water',
    label: 'Coast & Backwaters',
    slides: [
      {
        name: 'Goa',
        searchCity: 'Goa',
        region: 'West Coast',
        tagline: 'Colourful beach huts shaded by swaying palms',
        image: '/images/sunset-goa.jpg',
        alt: 'Colourful wooden beach huts lined under coconut palms along Palolem Beach in Goa',
        objectPosition: 'center 42%',
        warmOverlay:
          'linear-gradient(125deg, rgba(245, 158, 11, 0.16) 0%, rgba(232, 71, 95, 0.1) 55%, rgba(15, 23, 42, 0.22) 100%)',
        accentColor: '#fbbf24',
      },
      {
        name: 'Udaipur',
        searchCity: 'Udaipur',
        region: 'Rajasthan',
        tagline: 'Evening boat cruises beneath City Palace',
        image: '/images/sunset-udaipur.jpg',
        alt: 'City Palace of Udaipur glowing in golden light above Lake Pichola',
        objectPosition: 'center 45%',
        warmOverlay:
          'linear-gradient(125deg, rgba(217, 119, 6, 0.18) 0%, rgba(232, 71, 95, 0.1) 55%, rgba(15, 23, 42, 0.22) 100%)',
        accentColor: '#fdba74',
      },
      {
        name: 'Alleppey (Alappuzha)',
        searchCity: 'Alappuzha',
        region: 'Kerala Backwaters',
        tagline: 'Quiet houseboats gliding past coconut groves',
        image: '/images/sunset-kerala.jpg',
        alt: 'Traditional houseboat gliding along the tranquil palm-lined backwaters of Alleppey',
        objectPosition: 'center 50%',
        warmOverlay:
          'linear-gradient(125deg, rgba(217, 119, 6, 0.14) 0%, rgba(30, 64, 175, 0.1) 55%, rgba(15, 23, 42, 0.24) 100%)',
        accentColor: '#93c5fd',
      },
      {
        name: 'Andaman',
        searchCity: 'Port Blair',
        region: 'Andaman & Nicobar',
        tagline: 'Turquoise coves and sunny wooden jetties',
        image: '/images/banner-andaman.jpg',
        alt: 'Palm-framed turquoise beach, wooden boat, and jetty under bright tropical skies',
        objectPosition: 'center 55%',
        warmOverlay:
          'linear-gradient(125deg, rgba(251, 146, 60, 0.14) 0%, rgba(8, 145, 178, 0.1) 55%, rgba(15, 23, 42, 0.2) 100%)',
        accentColor: '#7dd3fc',
      },
      {
        name: 'Munnar',
        searchCity: 'Munnar',
        region: 'Kerala',
        tagline: 'Misty winding roads through lush tea hills',
        image: '/images/banner-munnar.jpg',
        alt: 'Rolling emerald hills and tea valleys of Munnar under drifting clouds',
        objectPosition: 'center 48%',
        warmOverlay:
          'linear-gradient(125deg, rgba(217, 119, 6, 0.14) 0%, rgba(21, 128, 61, 0.1) 55%, rgba(15, 23, 42, 0.22) 100%)',
        accentColor: '#86efac',
      },
    ],
  },
  {
    id: 'gems',
    label: 'Cities & Southern Gems',
    slides: [
      {
        name: 'New Delhi',
        searchCity: 'New Delhi',
        region: 'Delhi NCR',
        tagline: 'Grand avenues lit pink at twilight',
        image: '/images/banner-delhi.jpg',
        alt: 'India Gate illuminated against a pink and violet sunset in New Delhi',
        objectPosition: 'center 32%',
        warmOverlay:
          'linear-gradient(125deg, rgba(190, 24, 93, 0.16) 0%, rgba(251, 146, 60, 0.1) 55%, rgba(15, 23, 42, 0.22) 100%)',
        accentColor: '#fdba74',
      },
      {
        name: 'Hampi',
        searchCity: 'Hampi',
        region: 'Karnataka',
        tagline: 'Intricately carved ancient temple heritage',
        image: '/images/banner-hampi.jpg',
        alt: 'Ancient intricately carved stone temple architecture in Karnataka',
        objectPosition: 'center 42%',
        warmOverlay:
          'linear-gradient(125deg, rgba(180, 83, 9, 0.18) 0%, rgba(232, 71, 95, 0.1) 55%, rgba(15, 23, 42, 0.24) 100%)',
        accentColor: '#fcd34d',
      },
      {
        name: 'Coorg (Kodagu)',
        searchCity: 'Coorg',
        region: 'Karnataka',
        tagline: 'Cascading waterfalls in lush coffee country',
        image: '/images/banner-coorg.jpg',
        alt: 'Abbey Falls cascading through lush forest in Coorg, Karnataka',
        objectPosition: 'center 40%',
        warmOverlay:
          'linear-gradient(125deg, rgba(217, 119, 6, 0.14) 0%, rgba(21, 128, 61, 0.12) 55%, rgba(15, 23, 42, 0.24) 100%)',
        accentColor: '#a7f3d0',
      },
      {
        name: 'Ooty',
        searchCity: 'Ooty',
        region: 'Tamil Nadu',
        tagline: 'Quiet misty bungalows amid rolling tea slopes',
        image: '/images/banner-ooty.jpg',
        alt: 'Scenic misty tea estates and rolling blue hills near Ooty',
        objectPosition: 'center 45%',
        warmOverlay:
          'linear-gradient(125deg, rgba(217, 119, 6, 0.14) 0%, rgba(15, 118, 110, 0.12) 55%, rgba(15, 23, 42, 0.22) 100%)',
        accentColor: '#5eead4',
      },
      {
        name: 'Mumbai',
        searchCity: 'Mumbai',
        region: 'Maharashtra',
        tagline: 'Sea-breeze walks along Marine Drive',
        image: '/images/dest-mumbai.jpg',
        alt: 'Marine Drive waterfront promenade along the Arabian Sea in Mumbai',
        objectPosition: 'center 46%',
        warmOverlay:
          'linear-gradient(125deg, rgba(251, 146, 60, 0.14) 0%, rgba(37, 99, 235, 0.12) 55%, rgba(15, 23, 42, 0.24) 100%)',
        accentColor: '#93c5fd',
      },
    ],
  },
];

interface FlatSlideEntry {
  globalIndex: number;
  collectionId: SunsetCollection['id'];
  collectionIndex: number;
  indexInCollection: number;
  collectionLabel: string;
  slide: SunsetSlide;
}

const ALL_SLIDES: FlatSlideEntry[] = SUNSET_COLLECTIONS.flatMap(
  (group, collectionIndex) =>
    group.slides.map((slide, indexInCollection) => ({
      globalIndex:
        SUNSET_COLLECTIONS.slice(0, collectionIndex).reduce(
          (sum, prev) => sum + prev.slides.length,
          0,
        ) + indexInCollection,
      collectionId: group.id,
      collectionIndex,
      indexInCollection,
      collectionLabel: group.label,
      slide,
    })),
);

const TOTAL_IMAGES = ALL_SLIDES.length;
const AUTO_SLIDE_MS = 4000;

interface SunsetScrollShowcaseProps {
  onSelectDestination: (city: string) => void;
}

export function SunsetScrollShowcase({
  onSelectDestination,
}: SunsetScrollShowcaseProps) {
  const framerReducedMotion = useReducedMotion();
  const prefersReducedMotion = Boolean(framerReducedMotion);

  // Single atomic index (0..19) keeps image, title, region, tagline, button, counter, active tab & thumbnail in sync
  const [globalIndex, setGlobalIndex] = useState(0);
  const [timerResetKey, setTimerResetKey] = useState(0);
  const [userPaused, setUserPaused] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [isHovered, setIsHovered] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false,
  );
  const [isAllOpen, setIsAllOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const showcaseFrameRef = useRef<HTMLDivElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const modalRef = useDialogFocus<HTMLDivElement>(isAllOpen, () =>
    setIsAllOpen(false),
  );

  // Subtle vertical parallax + deepening warm tint driven by scroll progress through this section
  const { scrollYProgress: sectionProgress } = useScroll({
    target: showcaseFrameRef,
    offset: ['start end', 'end start'],
  });
  const parallaxY = useTransform(
    sectionProgress,
    [0, 1],
    isMobile ? [-10, 10] : [-22, 22],
  );
  const warmTintOpacity = useTransform(
    sectionProgress,
    [0, 0.45, 0.85, 1],
    [0.08, 0.24, 0.46, 0.54],
  );

  const currentEntry = ALL_SLIDES[globalIndex] ?? ALL_SLIDES[0];
  const collectionId = currentEntry.collectionId;
  const activeIndex = currentEntry.indexInCollection;
  const activeSlide = currentEntry.slide;
  const collection =
    SUNSET_COLLECTIONS[currentEntry.collectionIndex] ?? SUNSET_COLLECTIONS[0];
  const slides = collection.slides;

  // Pause ONLY when: user paused (or reduced-motion initial pause), mouse over main image, tab hidden, or gallery popup open
  const isAutoPaused = userPaused || isHovered || isTabHidden || isAllOpen;

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 767px)');
    function sync() {
      setIsMobile(mobileQuery.matches);
    }
    sync();
    mobileQuery.addEventListener('change', sync);
    return () => mobileQuery.removeEventListener('change', sync);
  }, []);

  // Pause cleanly when the browser tab is hidden and resume when visible
  useEffect(() => {
    function handleVisibilityChange() {
      setIsTabHidden(document.hidden);
    }
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () =>
      document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // Sync initial paused state if OS reduced-motion preference changes
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    function handleReducedChange(event: MediaQueryListEvent) {
      if (event.matches) {
        setUserPaused(true);
      }
    }
    media.addEventListener('change', handleReducedChange);
    return () => media.removeEventListener('change', handleReducedChange);
  }, []);

  // Auto-advance every 4s through all 5 photos in each category, then next category, looping after all 20
  useEffect(() => {
    if (isAutoPaused) {
      return;
    }

    const timer = window.setTimeout(() => {
      setGlobalIndex((prev) => (prev + 1) % TOTAL_IMAGES);
    }, AUTO_SLIDE_MS);

    return () => window.clearTimeout(timer);
  }, [isAutoPaused, globalIndex, timerResetKey]);

  function goToGlobalIndex(nextIndex: number) {
    const normalized = ((nextIndex % TOTAL_IMAGES) + TOTAL_IMAGES) % TOTAL_IMAGES;
    setGlobalIndex(normalized);
    setTimerResetKey((prev) => prev + 1);
  }

  function switchCollection(nextId: SunsetCollection['id']) {
    const first = ALL_SLIDES.find((entry) => entry.collectionId === nextId);
    if (first) {
      goToGlobalIndex(first.globalIndex);
    }
  }

  function stepSlide(delta: number) {
    goToGlobalIndex(globalIndex + delta);
  }

  function handleThumbnailClick(idx: number) {
    const target = ALL_SLIDES.find(
      (entry) =>
        entry.collectionId === collectionId && entry.indexInCollection === idx,
    );
    if (target) {
      goToGlobalIndex(target.globalIndex);
    }
  }

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    touchStartXRef.current = event.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const startX = touchStartXRef.current;
    const endX = event.changedTouches[0]?.clientX ?? null;
    touchStartXRef.current = null;

    if (startX !== null && endX !== null) {
      const deltaX = endX - startX;
      if (Math.abs(deltaX) > 40) {
        stepSlide(deltaX < 0 ? 1 : -1);
      }
    }
  }

  return (
    <section
      id="sunset-showcase"
      aria-label="Explore destinations across India"
      className="relative scroll-mt-20 bg-transparent py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6">
        {/* Centred Heading & Subtitle */}
        <SunsetReveal className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)] sm:text-4xl lg:text-[2.65rem]">
            Where will India take you?
          </h2>
          <p className="mt-3 text-sm leading-6 text-white/92 drop-shadow-[0_1px_8px_rgba(0,0,0,0.4)] sm:text-base">
            Golden ghats, snowy peaks and quiet backwaters. Find a stay near
            every view.
          </p>
        </SunsetReveal>

        {/* Category Tabs in One Row (sideways scroll on mobile, no number badges) */}
        <div
          role="tablist"
          aria-label="Destination categories"
          className="no-scrollbar mt-7 flex gap-2 overflow-x-auto pb-1 md:justify-center"
        >
          {SUNSET_COLLECTIONS.map((group) => {
            const isSelected = group.id === collectionId;
            return (
              <button
                key={group.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => switchCollection(group.id)}
                className={`btn-press min-h-[42px] shrink-0 whitespace-nowrap rounded-full px-5 py-2 text-sm font-semibold transition ${
                  isSelected
                    ? 'bg-[#e8475f] text-white shadow-[0_8px_22px_-8px_rgba(232,71,95,0.85)]'
                    : 'border border-white/25 bg-[#0f172a]/45 text-white backdrop-blur-sm hover:border-white/45 hover:bg-[#0f172a]/65'
                }`}
              >
                {group.label}
              </button>
            );
          })}
        </div>

        {/* Main Image Frame (~520px desktop, ~420px mobile) */}
        <SunsetReveal delay={0.08} yOffset={24}>
          <div
            ref={showcaseFrameRef}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative mt-6 flex h-[380px] w-full flex-col justify-end overflow-hidden rounded-3xl border border-white/20 bg-[#0f172a] shadow-[0_24px_60px_-18px_rgba(0,0,0,0.55)] sm:h-[420px] md:h-[clamp(400px,56svh,520px)]"
          >
            {slides.map((slide, index) => {
              const isActive = index === activeIndex;
              return (
                <div
                  key={`${collectionId}-${slide.name}`}
                  aria-hidden={!isActive}
                  className={`absolute inset-0 ${
                    prefersReducedMotion
                      ? isActive
                        ? 'z-10 opacity-100'
                        : 'pointer-events-none z-0 opacity-0'
                      : `transition-opacity duration-700 ease-out ${
                          isActive
                            ? 'z-10 opacity-100'
                            : 'pointer-events-none z-0 opacity-0'
                        }`
                  }`}
                >
                  <motion.div
                    style={
                      prefersReducedMotion
                        ? undefined
                        : { y: parallaxY, scale: 1.1 }
                    }
                    className="h-full w-full will-change-transform"
                  >
                    <ImageWithFallback
                      key={
                        isActive && !prefersReducedMotion
                          ? `${collectionId}-${slide.name}-zoom`
                          : `${collectionId}-${slide.name}-static`
                      }
                      src={slide.image}
                      alt={slide.alt}
                      style={{ objectPosition: slide.objectPosition }}
                      className={`h-full w-full object-cover brightness-[1.03] contrast-[1.05] sepia-[0.05] saturate-[1.08] ${
                        isActive && !prefersReducedMotion
                          ? `se-ken-burns ${isAutoPaused ? 'se-ken-burns-paused' : ''}`
                          : ''
                      }`}
                    />
                  </motion.div>
                  <div
                    className="absolute inset-0"
                    style={{ backgroundImage: slide.warmOverlay }}
                  />
                  {/* Scroll-deepening sunset warm tint (GPU opacity only) */}
                  <motion.div
                    style={{
                      opacity: prefersReducedMotion ? 0.16 : warmTintOpacity,
                      backgroundImage:
                        'linear-gradient(180deg, rgba(246,178,107,0.34) 0%, rgba(232,71,95,0.44) 52%, rgba(75,54,102,0.58) 100%)',
                    }}
                    className="pointer-events-none absolute inset-0"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a12]/84 via-[#0f172a]/24 to-transparent" />
                </div>
              );
            })}

            {/* Top-right Pause/Play + Category Counter (1 / 5) */}
            <div className="absolute right-4 top-4 z-30 flex items-center gap-2 sm:right-6 sm:top-6">
              <button
                type="button"
                onClick={() => setUserPaused((prev) => !prev)}
                aria-label={userPaused ? 'Play slideshow' : 'Pause slideshow'}
                aria-pressed={userPaused}
                className="se-glass-panel flex h-11 w-11 items-center justify-center rounded-full text-white transition hover:bg-white/25 active:scale-95 md:h-9 md:w-9"
              >
                {userPaused ? (
                  <Play className="h-3.5 w-3.5 translate-x-[1px]" aria-hidden="true" />
                ) : (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
              <span className="se-glass-panel tabular-nums inline-flex h-11 items-center rounded-full px-3.5 text-xs font-bold text-white md:h-9">
                {activeIndex + 1} / {slides.length}
              </span>
            </div>

            {/* Edge-centred Previous & Next Arrows (isolated wrappers prevent hover/scroll overrides) */}
            <div className="pointer-events-none absolute inset-y-0 left-3 z-30 flex items-center sm:left-5">
              <button
                type="button"
                onClick={() => stepSlide(-1)}
                aria-label="Previous destination"
                className="se-glass-panel pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full text-white transition-colors hover:bg-white/25 active:scale-95"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="pointer-events-none absolute inset-y-0 right-3 z-30 flex items-center sm:right-5">
              <button
                type="button"
                onClick={() => stepSlide(1)}
                aria-label="Next destination"
                className="se-glass-panel pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full text-white transition-colors hover:bg-white/25 active:scale-95"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Foreground City Name, Tagline & Action (generous side padding so arrows never cover text) */}
            <div className="relative z-20 px-16 pb-8 pt-10 sm:px-20 sm:pb-10">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-white/90">
                <MapPin
                  className="h-3.5 w-3.5"
                  style={{ color: activeSlide.accentColor }}
                  aria-hidden="true"
                />
                {activeSlide.region}
              </p>
              <h3 className="font-display mt-1 text-[26px] font-extrabold leading-tight tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.55)] sm:text-5xl">
                {activeSlide.name}
              </h3>
              <p className="mt-1.5 max-w-lg text-sm font-medium text-white/92 drop-shadow-[0_1px_8px_rgba(0,0,0,0.55)] sm:text-base">
                {activeSlide.tagline}
              </p>
              <button
                type="button"
                onClick={() => onSelectDestination(activeSlide.searchCity)}
                className="btn-press mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#e8475f] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_22px_-8px_rgba(232,71,95,0.85)] hover:bg-[#d93b53]"
              >
                Explore stays in {activeSlide.name}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Thin 4-second slide progress bar along bottom edge of main image */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[3px] bg-white/20"
            >
              {!prefersReducedMotion && (
                <div
                  key={`${globalIndex}-${timerResetKey}`}
                  className={`h-full w-full bg-[#e8475f] se-slide-progress ${
                    isAutoPaused ? 'se-slide-progress-paused' : ''
                  }`}
                />
              )}
            </div>
          </div>
        </SunsetReveal>

        {/* Five Equal Thumbnails (desktop grid, mobile horizontal scroll) */}
        <div className="no-scrollbar mt-4 flex gap-3 overflow-x-auto pb-1 md:grid md:grid-cols-5 md:overflow-visible md:pb-0">
          {slides.map((slide, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={`${collectionId}-thumb-${slide.name}`}
                type="button"
                onClick={() => handleThumbnailClick(idx)}
                aria-label={`Show ${slide.name}`}
                aria-pressed={isSelected}
                className={`group relative w-40 shrink-0 overflow-hidden rounded-2xl border-2 text-left transition md:w-auto ${
                  isSelected
                    ? 'border-[#e8475f] shadow-md'
                    : 'border-transparent opacity-80 hover:opacity-100'
                }`}
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#0f172a]">
                  <ImageWithFallback
                    src={slide.image}
                    alt={slide.name}
                    style={{ objectPosition: slide.objectPosition }}
                    className="se-card-img h-full w-full object-cover sepia-[0.05] saturate-[1.06]"
                    compact
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/78 via-black/15 to-transparent" />
                </div>
                <span className="absolute bottom-2 left-2.5 right-2.5 truncate text-xs font-bold text-white drop-shadow sm:text-[13px]">
                  {slide.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* View all 20 destinations CTA */}
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setIsAllOpen(true)}
            className="se-glass-panel btn-press inline-flex min-h-[46px] items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            <Grid2x2 className="h-4 w-4 text-[#ff8b9d]" aria-hidden="true" />
            View all {TOTAL_IMAGES} destinations
          </button>
        </div>
      </div>

      {/* All 20 Destinations Modal Grid (portaled to body so it always centers on viewport) */}
      {isAllOpen &&
        createPortal(
          <div
            data-lenis-prevent
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/65 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="all-destinations-title"
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                setIsAllOpen(false);
              }
            }}
          >
            <div
              ref={modalRef}
              tabIndex={-1}
              data-lenis-prevent
              className="toast-enter my-4 max-h-[min(88dvh,720px)] w-full max-w-5xl overflow-y-auto rounded-3xl border border-[var(--se-border)] bg-[var(--se-surface)] p-5 shadow-2xl focus:outline-none sm:p-8"
            >
              <div className="sticky -top-6 -mx-6 mb-6 flex items-start justify-between gap-4 border-b border-[var(--se-border)] bg-[var(--se-surface)]/95 px-6 pb-4 pt-6 backdrop-blur sm:-top-8 sm:-mx-8 sm:px-8 sm:pt-8">
                <div>
                  <h2
                    id="all-destinations-title"
                    className="font-display text-2xl font-extrabold text-[var(--se-text)] sm:text-3xl"
                  >
                    All {TOTAL_IMAGES} destinations
                  </h2>
                  <p className="mt-1 text-sm text-[var(--se-text-muted)]">
                    Click any place to search stays there.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAllOpen(false)}
                  aria-label="Close destinations gallery"
                  className="btn-press flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--se-border)] bg-[var(--se-surface-soft)] text-[var(--se-text)] hover:bg-[var(--se-border)]/60"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="space-y-8">
                {SUNSET_COLLECTIONS.map((group) => (
                  <div key={group.id}>
                    <h3 className="font-display mb-3.5 text-lg font-bold text-[var(--se-text)]">
                      {group.label}
                    </h3>
                    <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
                      {group.slides.map((slide) => (
                        <button
                          key={`${group.id}-all-${slide.name}`}
                          type="button"
                          onClick={() => {
                            setIsAllOpen(false);
                            onSelectDestination(slide.searchCity);
                          }}
                          className="se-card group overflow-hidden rounded-2xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--se-brand)]"
                        >
                          <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0f172a]">
                            <ImageWithFallback
                              src={slide.image}
                              alt={slide.alt}
                              style={{ objectPosition: slide.objectPosition }}
                              className="se-card-img h-full w-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                            <span className="absolute bottom-2 left-2.5 right-2.5 truncate text-xs font-bold text-white drop-shadow">
                              {slide.name}
                            </span>
                          </div>
                          <div className="p-2.5">
                            <p className="line-clamp-2 text-[11px] leading-4 text-[var(--se-text-muted)]">
                              {slide.tagline}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
