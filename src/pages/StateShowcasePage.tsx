import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Compass,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import {
  INDIAN_STATES_AND_UTS,
  type StateHighlight,
} from '../data/indianStates';
import {
  addDaysToDateString,
  buildSearchQueryParams,
  DEFAULT_PAGE_SIZE,
  DEFAULT_ROOM_COUNT,
  getTodayDateString,
} from '../utils/hotelSearch';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/** Smoothly reveals all 5 callouts quickly over a short scroll [0.16..0.62]. */
function getCalloutProgress(scrollProgress: number, index: number): number {
  const start = 0.16 + index * 0.055;
  const end = start + 0.24;
  return easeOutCubic(clamp01((scrollProgress - start) / (end - start)));
}

function DottedArrowConnector({
  side,
  progress,
  accent,
  curveUp = false,
}: {
  side: 'left' | 'right';
  progress: number;
  accent: string;
  curveUp?: boolean;
}) {
  const dashOffset = (1 - progress) * 90;
  const d =
    side === 'left'
      ? curveUp
        ? 'M 4 28 C 36 28, 52 8, 86 10'
        : 'M 4 12 C 36 12, 52 32, 86 30'
      : curveUp
        ? 'M 86 28 C 54 28, 38 8, 4 10'
        : 'M 86 12 C 54 12, 38 32, 4 30';

  const dotX = side === 'left' ? 86 : 4;
  const dotY = curveUp ? 10 : 30;
  const arrowPoints =
    side === 'left'
      ? curveUp
        ? '78,6 87,10 78,15'
        : '78,25 87,30 78,35'
      : curveUp
        ? '12,6 3,10 12,15'
        : '12,25 3,30 12,35';

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 92 40"
      className="h-10 w-[86px] shrink-0 overflow-visible xl:w-[104px]"
      style={{ opacity: Math.min(1, progress * 1.4) }}
    >
      <path
        d={d}
        fill="none"
        stroke={accent}
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="5 5"
        strokeDashoffset={dashOffset}
        opacity="0.92"
      />
      <polyline
        points={arrowPoints}
        fill="none"
        stroke={accent}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          opacity: progress > 0.72 ? (progress - 0.72) / 0.28 : 0,
        }}
      />
      <circle
        cx={dotX}
        cy={dotY}
        r={5}
        fill={accent}
        fillOpacity={0.28}
        style={{
          opacity: progress > 0.75 ? 1 : 0,
          transition: 'opacity 220ms ease',
        }}
      />
      <circle
        cx={dotX}
        cy={dotY}
        r={2.5}
        fill="#ffffff"
        style={{
          opacity: progress > 0.75 ? 1 : 0,
          transition: 'opacity 220ms ease',
        }}
      />
    </svg>
  );
}

function CalloutCard({
  item,
  index,
  accent,
  align = 'left',
}: {
  item: StateHighlight;
  index: number;
  accent: string;
  align?: 'left' | 'right';
}) {
  return (
    <div
      className={`w-full max-w-[260px] rounded-2xl border border-white/18 bg-[#0b1020]/76 px-4 py-3.5 text-white shadow-[0_18px_40px_-14px_rgba(0,0,0,0.68)] backdrop-blur-xl xl:max-w-[290px] ${
        align === 'right' ? 'text-right' : 'text-left'
      }`}
    >
      <div
        className={`flex items-center gap-2 ${
          align === 'right' ? 'flex-row-reverse' : ''
        }`}
      >
        <span
          className="font-modern tabular-nums inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-[#0b1020]"
          style={{ backgroundColor: accent }}
        >
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="font-modern text-[11px] font-semibold uppercase tracking-[0.09em] text-white/70">
          {item.label}
        </span>
      </div>
      <p className="font-modern mt-1.5 text-[14.5px] font-semibold leading-snug text-white xl:text-[15.5px]">
        {item.value}
      </p>
    </div>
  );
}

export function StateShowcasePage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const stageOuterRef = useRef<HTMLDivElement | null>(null);

  const [prefersReduced, setPrefersReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [scrollProgress, setScrollProgress] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 1
      : 0,
  );

  const stateIndex = useMemo(
    () => INDIAN_STATES_AND_UTS.findIndex((s) => s.slug === slug),
    [slug],
  );
  const state = stateIndex >= 0 ? INDIAN_STATES_AND_UTS[stateIndex] : null;
  const prevState =
    stateIndex >= 0
      ? INDIAN_STATES_AND_UTS[
          (stateIndex - 1 + INDIAN_STATES_AND_UTS.length) %
            INDIAN_STATES_AND_UTS.length
        ]
      : null;
  const nextState =
    stateIndex >= 0
      ? INDIAN_STATES_AND_UTS[
          (stateIndex + 1) % INDIAN_STATES_AND_UTS.length
        ]
      : null;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setScrollProgress(prefersReduced ? 1 : 0);
  }, [slug, prefersReduced]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setPrefersReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        navigate('/destinations');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate]);

  useEffect(() => {
    if (prefersReduced) {
      setScrollProgress(1);
      return;
    }

    let rafId = 0;
    const measure = () => {
      const el = stageOuterRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = clamp01(-rect.top / totalScrollable);
      setScrollProgress(raw);
    };

    const onScroll = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [prefersReduced, slug]);

  if (!state) {
    return (
      <main className="se-container flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--se-brand-soft)] text-[var(--se-brand)]">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="font-modern mt-4 text-3xl font-bold text-[var(--se-text)]">
          Destination not found
        </h1>
        <p className="mt-2 max-w-md text-sm text-[var(--se-text-muted)]">
          We couldn&apos;t find that state or union territory. Browse all 36 destinations across India.
        </p>
        <Link
          to="/destinations"
          className="btn-press mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[var(--se-brand-cta)] px-6 text-sm font-semibold text-white hover:bg-[var(--se-brand-hover)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Destinations
        </Link>
      </main>
    );
  }

  const today = getTodayDateString();
  const tomorrow = addDaysToDateString(today, 1);
  const searchHref = `/hotels/search?${buildSearchQueryParams({
    city: state.searchCity,
    startDate: today,
    endDate: tomorrow,
    roomCount: DEFAULT_ROOM_COUNT,
    page: 0,
    size: DEFAULT_PAGE_SIZE,
  }).toString()}`;

  // Scroll camera zoom math: smoothly expand a REAL framed card box from centered
  // 52vw × 60vh (full uncropped photo!) to 100vw × 100% viewport bleed on a short scroll.
  const zoomT = easeOutCubic(clamp01(scrollProgress / 0.48));
  const cardWidthPct = 52 + zoomT * 48; // 52% -> 100%
  const cardHeightPct = 60 + zoomT * 40; // 60% -> 100%
  const cardTopPct = 52 - zoomT * 2; // slightly below title badge -> centered 50%
  const cardRadius = (1 - zoomT) * 28; // px rounding shrinking to 0
  const imageScale = 1.0 + zoomT * 0.03; // whisper-subtle glide keeping full photo visible & HD sharp

  function handleBackdropClick(event: React.MouseEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement | null;
    if (target?.closest('a, button')) return;
    navigate('/destinations');
  }

  // Split giant heading slides outward & dissolves as card fills screen
  const splitOut = easeOutCubic(clamp01(scrollProgress / 0.36));
  const titleOpacity = 1 - splitOut * 0.92;

  // Inner "type-in-the-scene" state name and action bar arrive quickly with the callouts
  const sceneWordOpacity = easeOutCubic(clamp01((scrollProgress - 0.12) / 0.3));
  const bottomBarOpacity = easeOutCubic(clamp01((scrollProgress - 0.28) / 0.28));

  // Display only 5 curated properties on the showcase (3 left, 2 balanced right)
  const displayHighlights = state.highlights.slice(0, 5);
  const leftHighlights = displayHighlights.slice(0, 3);
  const rightHighlights = displayHighlights.slice(3, 5);

  return (
    <div className="min-h-screen bg-[#090d16] text-white">
      {/* ── DESKTOP / TABLET: Scroll Camera Zoom Stage with Type-in-the-Scene & Dotted Arrows ── */}
      <div
        ref={stageOuterRef}
        className={`relative hidden lg:block ${
          prefersReduced ? 'h-[100svh]' : 'h-[140vh]'
        }`}
      >
        <div
          onClick={handleBackdropClick}
          title="Click anywhere to close"
          className="sticky top-0 h-[calc(100svh-64px)] w-full cursor-pointer overflow-hidden bg-[#070a12]"
        >
          {/* Ambient radial glow matching the state photo accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(circle at 50% 48%, ${state.accent}2c, transparent 58%), linear-gradient(180deg, #070a12 0%, #0d1324 100%)`,
            }}
          />

          {/* Compact close pill (also Esc or clicking anywhere closes) */}
          <button
            type="button"
            onClick={() => navigate('/destinations')}
            aria-label="Close and return to Destinations"
            className="btn-press absolute right-5 top-4 z-50 inline-flex h-10 items-center gap-1.5 rounded-full border border-white/25 bg-[#0b1020]/70 px-3.5 text-xs font-semibold text-white/95 backdrop-blur-md transition hover:bg-[#0b1020]/95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span className="hidden xl:inline">Close</span>
          </button>

          {/* Phase 1 Type-in-the-scene words flanking the small centered card */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-between px-6 xl:px-10"
            style={{ opacity: titleOpacity }}
          >
            <span
              className="font-modern max-w-[21%] text-[clamp(1.5rem,2.6vw,3rem)] font-bold uppercase tracking-[-0.035em] text-white/90"
              style={{
                transform: `translateX(${-splitOut * 140}px)`,
              }}
            >
              {state.region}
            </span>
            <span
              className="font-modern max-w-[21%] text-right font-normal italic"
              style={{
                fontFamily: 'var(--font-serif-italic)',
                color: state.accent,
                fontSize: 'clamp(2.2rem,4vw,4.4rem)',
                transform: `translateX(${splitOut * 140}px)`,
              }}
            >
              {state.type === 'ut' ? 'Territory' : 'India'}
            </span>
          </div>

          {/* Scroll-Camera Expanding Photo Card (real box resize keeps 100% of photo visible, zero slicing!) */}
          <div
            className="absolute left-1/2 z-20 overflow-hidden shadow-[0_28px_80px_-20px_rgba(0,0,0,0.75)] will-change-[width,height,border-radius,top]"
            style={{
              width: `${cardWidthPct}%`,
              height: `${cardHeightPct}%`,
              top: `${cardTopPct}%`,
              transform: 'translate(-50%, -50%)',
              borderRadius: `${cardRadius}px`,
            }}
          >
            {state.isPortrait ? (
              <>
                {/* Blurred ambient fill so portrait landmarks never get harshly cropped */}
                <img
                  src={state.image}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-2xl"
                />
                <img
                  src={state.image}
                  alt={state.alt}
                  style={{
                    transform: `scale(${imageScale})`,
                  }}
                  className="relative z-10 h-full w-full object-contain will-change-transform"
                />
              </>
            ) : (
              <img
                src={state.image}
                alt={state.alt}
                style={{
                  objectPosition: state.objectPosition ?? 'center center',
                  transform: `scale(${imageScale})`,
                }}
                className="h-full w-full object-cover will-change-transform"
              />
            )}
            {/* Atmospheric scrim deepens smoothly as callouts appear */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
              style={{
                background:
                  'radial-gradient(circle at 50% 48%, rgba(7,10,18,0.28) 0%, rgba(7,10,18,0.72) 82%), linear-gradient(to bottom, rgba(7,10,18,0.62) 0%, rgba(7,10,18,0.28) 45%, rgba(7,10,18,0.82) 100%)',
                opacity: 0.45 + zoomT * 0.55,
              }}
            />
          </div>

          {/* Centered state title badge visible during Phase 1 before full zoom */}
          <div
            className="pointer-events-none absolute inset-x-0 top-[4.5%] z-30 flex flex-col items-center px-16 text-center"
            style={{ opacity: titleOpacity }}
          >
            <span className="rounded-full border border-white/22 bg-white/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/90 backdrop-blur-md">
              {state.type === 'ut' ? 'Union Territory' : 'Indian State'}
            </span>
            <h1 className="font-modern mt-2 text-[clamp(1.75rem,2.8vw,2.6rem)] font-bold leading-tight tracking-[-0.03em] text-white drop-shadow">
              {state.name}
            </h1>
          </div>

          {/* Scroll Cue (fades away once scrolling begins) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-6 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/20 bg-[#0b1020]/70 px-4 py-2 text-xs font-semibold text-white/90 backdrop-blur-md"
            style={{ opacity: clamp01(1 - scrollProgress * 4.5) }}
          >
            Scroll to fly in · Click anywhere to close
            <ArrowDown
              className="h-3.5 w-3.5 animate-bounce"
              style={{ color: state.accent }}
            />
          </div>

          {/* Phase 2: Monumental "Type-in-the-Scene" State Name behind callouts */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[13%] z-30 flex select-none flex-col items-center justify-center px-6 text-center"
            style={{
              opacity: sceneWordOpacity,
              transform: `translateY(${(1 - sceneWordOpacity) * 26}px)`,
            }}
          >
            <p className="font-modern text-xs font-semibold uppercase tracking-[0.22em] text-white/80">
              {state.region} · {state.famousPlace}
            </p>
            <h2
              className="font-modern mt-1 font-extrabold uppercase leading-[0.95] tracking-[-0.04em] text-white/[0.16]"
              style={{
                fontSize:
                  state.name.length > 18
                    ? 'clamp(2.8rem,5.2vw,5.2rem)'
                    : state.name.length > 12
                      ? 'clamp(3.6rem,7vw,6.8rem)'
                      : 'clamp(4.4rem,9vw,8.6rem)',
                WebkitTextStroke: `2px rgba(255,255,255,0.52)`,
                textShadow: `0 0 42px ${state.accent}44`,
              }}
            >
              {state.name}
            </h2>
          </div>

          {/* Phase 2: 5 Modern Property Callouts with Curved Dotted SVG Arrows */}
          <div className="pointer-events-none absolute inset-0 z-30 mx-auto flex max-w-[1460px] items-center justify-between px-6 pt-28 pb-24 xl:px-10">
            {/* Left 3 Callouts */}
            <div className="pointer-events-auto flex flex-col gap-5 xl:gap-6">
              {leftHighlights.map((item, i) => {
                const p = getCalloutProgress(scrollProgress, i);
                return (
                  <div
                    key={item.label}
                    className="flex items-center"
                    style={{
                      opacity: p,
                      transform: `translateX(${(1 - p) * -32}px)`,
                    }}
                  >
                    <CalloutCard
                      item={item}
                      index={i}
                      accent={state.accent}
                      align="left"
                    />
                    <DottedArrowConnector
                      side="left"
                      progress={p}
                      accent={state.accent}
                      curveUp={i === 2}
                    />
                  </div>
                );
              })}
            </div>

            {/* Right 2 Callouts (vertically centered opposite left 3) */}
            <div className="pointer-events-auto flex flex-col gap-8 xl:gap-10">
              {rightHighlights.map((item, i) => {
                const idx = i + 3;
                const p = getCalloutProgress(scrollProgress, idx);
                return (
                  <div
                    key={item.label}
                    className="flex items-center"
                    style={{
                      opacity: p,
                      transform: `translateX(${(1 - p) * 32}px)`,
                    }}
                  >
                    <DottedArrowConnector
                      side="right"
                      progress={p}
                      accent={state.accent}
                      curveUp={i === 1}
                    />
                    <CalloutCard
                      item={item}
                      index={idx}
                      accent={state.accent}
                      align="right"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom floating action bar once camera finishes opening */}
          <div
            className="absolute inset-x-0 bottom-6 z-40 flex justify-center px-6"
            style={{
              opacity: bottomBarOpacity,
              pointerEvents: bottomBarOpacity > 0.35 ? 'auto' : 'none',
              transform: `translateY(${(1 - bottomBarOpacity) * 18}px)`,
            }}
          >
            <div className="flex flex-wrap items-center gap-3 rounded-full border border-white/20 bg-[#0b1020]/82 p-2 shadow-2xl backdrop-blur-xl">
              <Link
                to="/destinations"
                className="btn-press inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-white/90 transition hover:bg-white/12 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                All states
              </Link>

              <Link
                to={searchHref}
                className="se-explore-search-btn font-modern btn-press inline-flex min-h-[46px] items-center gap-2 rounded-full px-6 text-sm font-semibold text-white"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                Find hotels in {state.searchCity}
              </Link>

              {nextState && (
                <Link
                  to={`/destinations/${nextState.slug}`}
                  className="btn-press inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-white/90 transition hover:bg-white/12 hover:text-white"
                >
                  Next: {nextState.name}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── MOBILE & TABLET (< lg): Clean Hero + Vertical Dotted-Arrow Highlights Timeline ── */}
      <div className="lg:hidden">
        <div className="relative flex min-h-[54vh] flex-col justify-end overflow-hidden px-4 pb-8 pt-24">
          <img
            src={state.image}
            alt={state.alt}
            style={{ objectPosition: state.objectPosition ?? 'center center' }}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090d16] via-[#090d16]/45 to-[#090d16]/50"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[30%] select-none overflow-hidden text-center font-modern text-[clamp(3rem,15vw,5.5rem)] font-extrabold uppercase leading-none tracking-[-0.04em] text-white/[0.12]"
            style={{ WebkitTextStroke: '1.5px rgba(255,255,255,0.42)' }}
          >
            {state.name}
          </div>

          <div className="relative z-10">
            <Link
              to="/destinations"
              className="mb-4 inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/25 bg-[#0b1020]/60 px-3.5 text-xs font-semibold text-white backdrop-blur-md"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              All states
            </Link>
            <h1 className="font-modern text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-4xl">
              {state.name}
            </h1>
            <p className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-white/90">
              <MapPin
                className="h-4 w-4 shrink-0"
                style={{ color: state.accent }}
                aria-hidden="true"
              />
              {state.famousPlace}
            </p>
            <p className="mt-2 max-w-md text-sm leading-6 text-white/80">
              {state.tagline}
            </p>
          </div>
        </div>

        {/* Vertical Dotted Arrow Timeline for the 5 properties */}
        <section className="px-4 pb-28 pt-8">
          <h2 className="font-modern text-lg font-bold text-white">
            Why visit{' '}
            <span style={{ color: state.accent }}>{state.name}</span>
          </h2>
          <div className="relative mt-5 space-y-4 pl-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-5 left-2.5 top-5 w-0 border-l-2 border-dashed"
              style={{ borderColor: `${state.accent}88` }}
            />
            {displayHighlights.map((item, idx) => (
              <div key={item.label} className="relative flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="absolute -left-[27px] flex h-3.5 w-3.5 items-center justify-center rounded-full"
                  style={{ backgroundColor: state.accent }}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#090d16]" />
                </span>
                <span
                  aria-hidden="true"
                  className="w-4 shrink-0 border-t-2 border-dashed"
                  style={{ borderColor: state.accent }}
                />
                <div className="flex-1 rounded-2xl border border-white/14 bg-white/[0.06] px-4 py-3 backdrop-blur-md">
                  <p className="font-modern text-[11px] font-semibold uppercase tracking-[0.09em] text-white/65">
                    {String(idx + 1).padStart(2, '0')} · {item.label}
                  </p>
                  <p className="font-modern mt-0.5 text-[15px] font-semibold text-white">
                    {item.value}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col gap-3">
            <Link
              to={searchHref}
              className="se-explore-search-btn font-modern flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold text-white"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Find hotels in {state.searchCity}
            </Link>
            <div className="grid grid-cols-2 gap-2.5">
              {prevState && (
                <Link
                  to={`/destinations/${prevState.slug}`}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-white/18 bg-white/[0.06] px-3 text-xs font-semibold text-white/90"
                >
                  <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{prevState.name}</span>
                </Link>
              )}
              {nextState && (
                <Link
                  to={`/destinations/${nextState.slug}`}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-white/18 bg-white/[0.06] px-3 text-xs font-semibold text-white/90"
                >
                  <span className="truncate">{nextState.name}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
