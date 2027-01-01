import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowRight, BedDouble } from 'lucide-react';
import { HERO_DESTINATIONS, type DestinationItem } from '../../data/destinations';
import type { HotelSearchValidationInput } from '../../utils/hotelSearch';
import { HotelSearchForm } from '../hotel/HotelSearchForm';

const Hero3DScene = lazy(() => import('./Hero3DScene'));

const CONTINUOUS_SPEED = 1.05; // energetic kinetic flow (~0.95s per card passing spotlight)
const SKY_CYCLE_MS = 12000; // lively modern aurora pulse

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    );
  } catch {
    return false;
  }
}

interface Hero3DExperienceProps {
  onSearch: (values: HotelSearchValidationInput) => void;
  onSelectDestination: (city: string) => void;
  selectedCity?: string;
  focusDateSignal?: number;
}

export function Hero3DExperience({
  onSearch,
  onSelectDestination,
  selectedCity,
  focusDateSignal,
}: Hero3DExperienceProps) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const mobileStripRef = useRef<HTMLDivElement | null>(null);

  const loopPosRef = useRef(0);
  const speedRef = useRef(CONTINUOUS_SPEED);
  const skyPhaseRef = useRef(0);
  const activeIdxRef = useRef(0);

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 767px)').matches
      : false,
  );
  const [prefersReduced, setPrefersReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [hasWebGL, setHasWebGL] = useState(true);

  // Start paused when user prefers reduced motion
  const [isUserPaused, setIsUserPaused] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [isInView, setIsInView] = useState(true);
  const [isTabHidden, setIsTabHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false,
  );
  const [isCardHovered, setIsCardHovered] = useState(false);
  const [isCardFocused, setIsCardFocused] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isMobileHovered, setIsMobileHovered] = useState(false);

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setHasWebGL(detectWebGL());

    const mobileMq = window.matchMedia('(max-width: 767px)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMobile = () => setIsMobile(mobileMq.matches);
    const onMotion = () => {
      setPrefersReduced(motionMq.matches);
      if (motionMq.matches) {
        setIsUserPaused(true);
      }
    };

    const onVisibility = () => setIsTabHidden(document.hidden);

    mobileMq.addEventListener('change', onMobile);
    motionMq.addEventListener('change', onMotion);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      mobileMq.removeEventListener('change', onMobile);
      motionMq.removeEventListener('change', onMotion);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const use3D = !isMobile && hasWebGL;
  const totalCount = isMobile ? 8 : HERO_DESTINATIONS.length;
  const activeItem: DestinationItem =
    HERO_DESTINATIONS[activeIndex % totalCount] ?? HERO_DESTINATIONS[0];
  const mobileCards = HERO_DESTINATIONS.slice(0, 8);

  // Cards advance automatically unless paused by reduced motion, hover, focus, search bar, hidden tab, or off-screen hero
  const isCardLoopPlaying =
    !isUserPaused &&
    isInView &&
    !isTabHidden &&
    !isCardHovered &&
    !isCardFocused &&
    !isSearchFocused &&
    !isMobileHovered;

  // Ambient floating / rippling water / sky cycle pause when tab/hero hidden OR reduced-motion started paused
  const isAmbientActive =
    isInView && !isTabHidden && !(prefersReduced && isUserPaused);

  // Keep navbar transparent & crisp white over the modern dark aurora backdrop
  useEffect(() => {
    document.documentElement.dataset.heroPinned =
      use3D && isInView ? 'true' : 'false';
    document.documentElement.dataset.heroSky = 'dark';
    return () => {
      delete document.documentElement.dataset.heroPinned;
      delete document.documentElement.dataset.heroSky;
    };
  }, [use3D, isInView]);

  // Observe whether hero is currently in viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        setIsInView(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Unified rAF clock: continuous silky conveyor with exponential momentum ease (no stop-and-go ticks!)
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dtMs = Math.min(100, Math.max(0, now - lastTs));
      const dtSec = dtMs / 1000;
      lastTs = now;

      // Aurora mesh breathes continuously while visible
      if (isAmbientActive) {
        skyPhaseRef.current = (skyPhaseRef.current + dtMs / SKY_CYCLE_MS) % 1;
      }

      // Exponential momentum ease: glides softly to a stop on hover/pause, accelerates smoothly back on resume
      const targetSpeed = isCardLoopPlaying ? CONTINUOUS_SPEED : 0;
      const damp = 1 - Math.exp(-dtSec * 4.2);
      speedRef.current += (targetSpeed - speedRef.current) * damp;

      // Advance loop continuously (zero robotic pauses!)
      if (speedRef.current > 0.001) {
        loopPosRef.current =
          (loopPosRef.current + speedRef.current * dtSec) % totalCount;
      }

      // Front spotlight index ALWAYS matches the solid front card (switches the moment previous card begins fading out)
      const frontIdx =
        ((Math.floor(loopPosRef.current + 0.98) % totalCount) + totalCount) %
        totalCount;
      if (frontIdx !== activeIdxRef.current) {
        activeIdxRef.current = frontIdx;
        setActiveIndex(frontIdx);

        if (isMobile && mobileStripRef.current) {
          const targetCard = mobileStripRef.current.children[frontIdx] as
            | HTMLElement
            | undefined;
          targetCard?.scrollIntoView({
            behavior: prefersReduced ? 'auto' : 'smooth',
            inline: 'start',
            block: 'nearest',
          });
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isAmbientActive, isCardLoopPlaying, isMobile, prefersReduced, totalCount]);

  // Reset active index within mobile 8-card bounds when viewport switches
  useEffect(() => {
    if (activeIndex >= totalCount) {
      setActiveIndex(0);
      loopPosRef.current = 0;
    }
  }, [activeIndex, totalCount]);

  function handleSearchFocusCapture() {
    setIsSearchFocused(true);
  }

  function handleSearchBlurCapture(event: React.FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsSearchFocused(false);
    }
  }

  // Mobile layout OR no-WebGL fallback (normal scrolling, 8 swipeable cards, pause/play button)
  if (!use3D) {
    return (
      <section
        ref={sectionRef}
        aria-label="Explore India with StayEase"
        className="relative overflow-hidden bg-[#090c16] pb-24 pt-24 text-white md:min-h-[100svh] md:pb-12 md:pt-28"
      >
        {/* Adaptive ambient aurora matching active photo colors (mobile & WebGL fallback) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-all duration-700"
          style={{
            background: `radial-gradient(circle at 80% 18%, ${activeItem.ambient.primary}52, transparent 48%), radial-gradient(circle at 18% 72%, ${activeItem.ambient.secondary}66, transparent 52%), radial-gradient(circle at 60% 85%, ${activeItem.ambient.accent}30, transparent 44%), linear-gradient(180deg, #090c16 0%, #0e1222 100%)`,
          }}
        />

        {/* Type-in-the-scene background watermark behind swipeable cards on mobile */}
        <div
          aria-hidden="true"
          key={`bgword-${activeItem.id}`}
          className="se-kinetic-in pointer-events-none absolute inset-x-0 top-[44%] z-[1] select-none overflow-hidden text-center font-modern text-[clamp(4.2rem,20vw,9rem)] font-extrabold uppercase leading-none tracking-[-0.04em] text-white/[0.06]"
          style={{
            WebkitTextStroke: '1.5px rgba(255,255,255,0.22)',
          }}
        >
          {activeItem.name.replace(/,.*/, '')}
        </div>

        <div className="se-container relative z-10 flex flex-col gap-5">
          <div className="max-w-xl">
            <p className="mb-3 inline-flex items-center gap-2.5 rounded-full border border-white/22 bg-white/[0.12] px-4 py-2 text-[15px] font-semibold text-white shadow-[0_10px_28px_-12px_rgba(0,0,0,0.5)] backdrop-blur-md sm:text-[18px]">
              <BedDouble className="h-4.5 w-4.5 shrink-0 text-[#f6b394]" aria-hidden="true" />
              Book hotels and rooms across India
            </p>
            <h1
              key={activeItem.id}
              className="se-kinetic-in font-sans text-[2.3rem] font-extrabold leading-[1.02] tracking-[-0.03em] text-white sm:text-6xl"
            >
              <span className="block">{activeItem.headline1}</span>
              <span
                className="block font-normal italic text-[#f6b394]"
                style={{
                  fontFamily: 'var(--font-serif-italic)',
                  fontSize: '1.14em',
                }}
              >
                {activeItem.headline2}
              </span>
            </h1>
            <p className="mt-2.5 max-w-md text-[15px] leading-6 text-white/92 sm:text-base">
              {activeItem.tagline}
            </p>
            <p className="mt-1.5 max-w-md text-[13.5px] leading-5 text-white/75 sm:text-sm">
              Pick your city and dates, then book your room in minutes.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onSelectDestination(activeItem.searchCity)}
                className="btn-press inline-flex min-h-[48px] items-center gap-3 rounded-full bg-white py-1.5 pl-5 pr-2 text-sm font-semibold text-[#0f172a] shadow-lg transition hover:bg-white/92"
              >
                Find hotels in {activeItem.name}
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f97316] text-white">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>
            </div>
          </div>

          <div
            ref={mobileStripRef}
            aria-label="Featured destinations"
            onPointerEnter={() => setIsMobileHovered(true)}
            onPointerLeave={() => setIsMobileHovered(false)}
            onTouchStart={() => setIsMobileHovered(true)}
            onTouchEnd={() => setIsMobileHovered(false)}
            className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0"
          >
            {mobileCards.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectDestination(item.searchCity)}
                  className={`group relative aspect-[3/5] w-[190px] shrink-0 snap-start overflow-hidden rounded-[22px] border bg-[#1b1530] text-left shadow-[0_18px_36px_-14px_rgba(0,0,0,0.55)] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f97316] sm:w-[215px] ${
                    isSelected
                      ? 'border-[#ffe4ec] ring-2 ring-[#f97316]/65'
                      : 'border-[#ffe4ec]/55 opacity-90'
                  }`}
                >
                  <img
                    src={item.cardTexture}
                    alt={item.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/58 via-transparent to-transparent" />
                  <span className="absolute left-3 top-3 rounded-full border border-white/45 bg-[#0f172a]/35 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                    {item.number}
                  </span>
                  <span className="absolute bottom-3.5 left-3.5 right-3.5 truncate font-display text-lg font-bold text-white drop-shadow">
                    {item.name}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            className="pt-1"
            onFocusCapture={handleSearchFocusCapture}
            onBlurCapture={handleSearchBlurCapture}
          >
            <HotelSearchForm
              initialValues={
                selectedCity !== undefined ? { city: selectedCity } : undefined
              }
              focusDateSignal={focusDateSignal}
              onSearch={onSearch}
              variant="hero"
              glass
            />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      aria-label="Book hotels and rooms across India with StayEase"
      className="relative h-[100svh] min-h-[620px] w-full overflow-hidden bg-[#090c16]"
    >
      {/* Lazy-loaded Three.js + @react-three/fiber Canvas */}
      <div className="absolute inset-0 z-0">
        <Suspense
          fallback={
            <div
              className="h-full w-full bg-[#090c16]"
              style={{
                background:
                  'radial-gradient(circle at 74% 38%, rgba(232,71,95,0.28), transparent 44%), radial-gradient(circle at 24% 22%, rgba(97,69,217,0.24), transparent 46%), linear-gradient(180deg, #090c16 0%, #0e1222 100%)',
              }}
            />
          }
        >
          <Hero3DScene
            destinations={HERO_DESTINATIONS}
            loopPosRef={loopPosRef}
            skyPhaseRef={skyPhaseRef}
            ambientActive={isAmbientActive}
            isActive={isInView}
            onSelectCity={onSelectDestination}
            onHoverCity={(city) => setIsCardHovered(Boolean(city))}
          />
        </Suspense>
      </div>

      {/* Subtle left-side scrim for crisp typography contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[50%] bg-gradient-to-r from-[#090c16]/62 via-[#090c16]/24 to-transparent"
      />

      {/* Keyboard-accessible destination links (pauses rotation while focused) */}
      <nav
        aria-label="Destination cards"
        onFocusCapture={() => setIsCardFocused(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setIsCardFocused(false);
          }
        }}
        className="sr-only focus-within:not-sr-only focus-within:absolute focus-within:left-6 focus-within:top-20 focus-within:z-50 focus-within:flex focus-within:max-w-lg focus-within:flex-wrap focus-within:gap-1.5 focus-within:rounded-2xl focus-within:border focus-within:border-white/25 focus-within:bg-[#0f172a]/92 focus-within:p-3 focus-within:shadow-2xl"
      >
        {HERO_DESTINATIONS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectDestination(item.searchCity)}
            className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white hover:bg-[#f97316] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f97316]"
          >
            {item.number} {item.name}
          </button>
        ))}
      </nav>

      {/* Main Content Layer (sized to fit comfortably at 1190×680 and 1440×900) */}
      <div className="pointer-events-none absolute inset-0 z-20 mx-auto flex w-full max-w-[1600px] flex-col justify-between px-6 pb-4 pt-[72px] lg:px-10 lg:pb-5 xl:px-12 xl:pb-7 xl:pt-24">
        <div className="flex flex-1 items-center">
          <div className="pointer-events-auto max-w-[46%] min-w-[330px] xl:max-w-[42%]">
            {/* Fixed punchline glass pill (never remounts while destinations cycle) */}
            <p className="mb-3 inline-flex items-center gap-2.5 rounded-full border border-white/24 bg-white/[0.12] px-4 py-2 text-[18px] font-semibold leading-snug text-white shadow-[0_10px_30px_-12px_rgba(0,0,0,0.5)] backdrop-blur-md xl:mb-4">
              <BedDouble className="h-5 w-5 shrink-0 text-[#f6b394]" aria-hidden="true" />
              Book hotels and rooms across India
            </p>

            <h1
              key={`title-${activeItem.id}`}
              className="se-kinetic-in font-sans text-[clamp(2.2rem,4vw,4.35rem)] font-bold leading-[1.01] tracking-[-0.035em] text-white"
            >
              <span className="block">{activeItem.headline1}</span>
              <span
                className="block font-normal italic text-[#f6b394]"
                style={{
                  fontFamily: 'var(--font-serif-italic)',
                  fontSize: '1.14em',
                  lineHeight: '0.98',
                }}
              >
                {activeItem.headline2}
              </span>
            </h1>

            <p
              key={`desc-${activeItem.id}`}
              className="se-kinetic-in mt-3 max-w-md text-[15px] leading-6 text-white/92 xl:mt-4 xl:text-base"
            >
              {activeItem.tagline}
            </p>

            <p className="mt-1.5 max-w-md text-[13.5px] leading-5 text-white/74 xl:mt-2 xl:text-[14.5px]">
              Pick your city and dates, then book your room in minutes.
            </p>

            <div className="mt-4 flex items-center gap-3.5 xl:mt-6">
              <button
                type="button"
                onClick={() => onSelectDestination(activeItem.searchCity)}
                className="btn-press group inline-flex min-h-[48px] items-center gap-3.5 rounded-full bg-white py-1.5 pl-6 pr-2 text-sm font-semibold text-[#0f172a] shadow-[0_14px_34px_-12px_rgba(0,0,0,0.45)] transition hover:bg-white/94 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f97316] xl:min-h-[50px]"
              >
                Find hotels in {activeItem.name}
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f97316] text-white transition-transform duration-200 group-hover:translate-x-0.5">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Glass Search Bar (pauses auto-advance while in use) */}
        <div
          className="pointer-events-auto relative z-30 mx-auto w-full max-w-[980px]"
          onFocusCapture={handleSearchFocusCapture}
          onBlurCapture={handleSearchBlurCapture}
        >
          <HotelSearchForm
            initialValues={
              selectedCity !== undefined ? { city: selectedCity } : undefined
            }
            focusDateSignal={focusDateSignal}
            onSearch={onSearch}
            variant="hero"
            glass
          />
        </div>
      </div>
    </section>
  );
}
