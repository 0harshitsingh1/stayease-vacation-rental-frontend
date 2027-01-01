import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface SlidePalette {
  mode: 'light' | 'dark';
  scrim: string;
  headingColor: string;
  subtitleColor: string;
  headingShadow: string;
  subtitleShadow: string;
  accentGradient: string;
  arrowClass: string;
}

interface BannerSlide {
  src: string;
  alt: string;
  position: string;
  palette: SlidePalette;
}

const LIGHT_ARROW_CLASS =
  'border-[#0f172a]/20 bg-white/65 text-[#0f172a] hover:bg-white/90 focus-visible:ring-[#0f172a]';
const DARK_ARROW_CLASS =
  'border-white/25 bg-[#0f172a]/50 text-white hover:bg-[#0f172a]/80 focus-visible:ring-[#ff4d6d]';

const BANNER_SLIDES: BannerSlide[] = [
  {
    // Bright boutique room with pink floral mural (lum 0.68)
    src: '/images/explore/slide-02.webp',
    alt: 'Bright boutique twin hotel room with floral mural and curved panoramic window',
    position: 'center 52%',
    palette: {
      mode: 'light',
      scrim:
        'linear-gradient(to bottom, rgba(255,248,250,0.48) 0%, rgba(255,244,247,0.62) 48%, rgba(15,23,42,0.52) 100%)',
      headingColor: '#231320',
      subtitleColor: '#3f2438',
      headingShadow: '0 2px 20px rgba(255,255,255,0.65)',
      subtitleShadow: '0 1px 12px rgba(255,255,255,0.75)',
      accentGradient: 'linear-gradient(95deg, #be123c 0%, #e11d74 52%, #7e22ce 100%)',
      arrowClass: LIGHT_ARROW_CLASS,
    },
  },
  {
    // Airy daylight bedroom with open balcony French doors (lum 0.70)
    src: '/images/explore/slide-06.webp',
    alt: 'Airy queen bedroom with open French balcony doors and natural daylight',
    position: 'center 55%',
    palette: {
      mode: 'light',
      scrim:
        'linear-gradient(to bottom, rgba(241,245,249,0.48) 0%, rgba(241,245,249,0.64) 48%, rgba(15,23,42,0.52) 100%)',
      headingColor: '#0f1d2e',
      subtitleColor: '#253952',
      headingShadow: '0 2px 20px rgba(255,255,255,0.7)',
      subtitleShadow: '0 1px 12px rgba(255,255,255,0.75)',
      accentGradient: 'linear-gradient(95deg, #0369a1 0%, #2563eb 52%, #6d28d9 100%)',
      arrowClass: LIGHT_ARROW_CLASS,
    },
  },
  {
    // Bright cool neutral twin suite (lum 0.73)
    src: '/images/explore/slide-03.webp',
    alt: 'Modern twin hotel suite with patterned carpet and sunlit seating nook',
    position: 'center 56%',
    palette: {
      mode: 'light',
      scrim:
        'linear-gradient(to bottom, rgba(248,250,252,0.48) 0%, rgba(241,245,249,0.64) 48%, rgba(15,23,42,0.54) 100%)',
      headingColor: '#18181b',
      subtitleColor: '#3f3f46',
      headingShadow: '0 2px 20px rgba(255,255,255,0.72)',
      subtitleShadow: '0 1px 12px rgba(255,255,255,0.78)',
      accentGradient: 'linear-gradient(95deg, #334155 0%, #9a3412 52%, #b45309 100%)',
      arrowClass: LIGHT_ARROW_CLASS,
    },
  },
  {
    // Moody slate boutique room with morning tea (lum 0.55)
    src: '/images/explore/slide-04.webp',
    alt: 'Cozy contemporary hotel bedroom with morning tea service by the window',
    position: 'center 54%',
    palette: {
      mode: 'dark',
      scrim:
        'linear-gradient(to bottom, rgba(15,23,42,0.45) 0%, rgba(15,23,42,0.62) 48%, rgba(11,14,24,0.84) 100%)',
      headingColor: '#f8fafc',
      subtitleColor: '#e2e8f0',
      headingShadow: '0 6px 24px rgba(0,0,0,0.55)',
      subtitleShadow: '0 2px 14px rgba(0,0,0,0.55)',
      accentGradient: 'linear-gradient(95deg, #fde68a 0%, #fdba74 52%, #93c5fd 100%)',
      arrowClass: DARK_ARROW_CLASS,
    },
  },
  {
    // White-brick cottage living room with warm wood table (lum 0.54)
    src: '/images/explore/slide-07.webp',
    alt: 'Inviting white-brick cottage living room with corner sofa and wooden table',
    position: 'center 55%',
    palette: {
      mode: 'dark',
      scrim:
        'linear-gradient(to bottom, rgba(35,24,18,0.42) 0%, rgba(30,22,18,0.62) 48%, rgba(18,14,12,0.82) 100%)',
      headingColor: '#fffaf3',
      subtitleColor: '#f5eadb',
      headingShadow: '0 6px 24px rgba(0,0,0,0.55)',
      subtitleShadow: '0 2px 14px rgba(0,0,0,0.5)',
      accentGradient: 'linear-gradient(95deg, #fcd34d 0%, #fb923c 52%, #fda4af 100%)',
      arrowClass: DARK_ARROW_CLASS,
    },
  },
  {
    // Classic heritage dark wood library lounge (lum 0.36)
    src: '/images/explore/slide-09.webp',
    alt: 'Classic heritage lounge with arched leaded windows and leather armchairs',
    position: 'center 52%',
    palette: {
      mode: 'dark',
      scrim:
        'linear-gradient(to bottom, rgba(20,16,12,0.48) 0%, rgba(20,16,12,0.58) 48%, rgba(12,10,8,0.84) 100%)',
      headingColor: '#fdf6e7',
      subtitleColor: '#e9dcc5',
      headingShadow: '0 6px 24px rgba(0,0,0,0.6)',
      subtitleShadow: '0 2px 14px rgba(0,0,0,0.55)',
      accentGradient: 'linear-gradient(95deg, #f6d365 0%, #e6a96b 55%, #c7f9cc 100%)',
      arrowClass: DARK_ARROW_CLASS,
    },
  },
  {
    // Warm charcoal hotel front desk & concierge (lum 0.32)
    src: '/images/explore/slide-05.webp',
    alt: 'Friendly hotel front desk staff welcoming guests at reception',
    position: 'center 30%',
    palette: {
      mode: 'dark',
      scrim:
        'linear-gradient(to bottom, rgba(16,18,28,0.5) 0%, rgba(16,18,28,0.62) 48%, rgba(10,12,20,0.86) 100%)',
      headingColor: '#f8fafc',
      subtitleColor: '#e2e8f0',
      headingShadow: '0 6px 24px rgba(0,0,0,0.62)',
      subtitleShadow: '0 2px 14px rgba(0,0,0,0.58)',
      accentGradient: 'linear-gradient(95deg, #ff9eb0 0%, #ffd0a6 52%, #c4b5fd 100%)',
      arrowClass: DARK_ARROW_CLASS,
    },
  },
  {
    // Sunlit room windowsill with green succulents (lum 0.53)
    src: '/images/explore/slide-08.webp',
    alt: 'Sunlit room windowsill lined with potted succulents and calm morning blinds',
    position: 'center 55%',
    palette: {
      mode: 'dark',
      scrim:
        'linear-gradient(to bottom, rgba(12,28,24,0.44) 0%, rgba(12,28,24,0.62) 48%, rgba(9,20,18,0.84) 100%)',
      headingColor: '#f0fdf4',
      subtitleColor: '#d1fae5',
      headingShadow: '0 6px 24px rgba(0,0,0,0.55)',
      subtitleShadow: '0 2px 14px rgba(0,0,0,0.5)',
      accentGradient: 'linear-gradient(95deg, #6ee7b7 0%, #5eead4 52%, #fde68a 100%)',
      arrowClass: DARK_ARROW_CLASS,
    },
  },
  {
    // Minimalist white interior with teal accent chair (lum 0.65)
    src: '/images/explore/slide-10.webp',
    alt: 'Minimalist modern stay interior featuring a teal accent chair and sideboard',
    position: 'center 55%',
    palette: {
      mode: 'light',
      scrim:
        'linear-gradient(to bottom, rgba(246,248,249,0.44) 0%, rgba(246,248,249,0.62) 48%, rgba(15,23,42,0.5) 100%)',
      headingColor: '#0e2830',
      subtitleColor: '#1f444f',
      headingShadow: '0 2px 20px rgba(255,255,255,0.72)',
      subtitleShadow: '0 1px 12px rgba(255,255,255,0.78)',
      accentGradient: 'linear-gradient(95deg, #0f766e 0%, #0284c7 52%, #b45309 100%)',
      arrowClass: LIGHT_ARROW_CLASS,
    },
  },
  {
    // Warm luxury amber & ivory bedroom (lum 0.64) — photo from user's screenshot!
    src: '/images/explore/slide-01.webp',
    alt: 'Warm luxury hotel bedroom with amber accents and glowing pendant lighting',
    position: 'center 52%',
    palette: {
      mode: 'light',
      scrim:
        'linear-gradient(to bottom, rgba(255,248,238,0.44) 0%, rgba(255,244,228,0.64) 48%, rgba(28,18,12,0.58) 100%)',
      headingColor: '#2d1c10',
      subtitleColor: '#4a301c',
      headingShadow: '0 2px 20px rgba(255,249,240,0.75)',
      subtitleShadow: '0 1px 12px rgba(255,249,240,0.8)',
      accentGradient: 'linear-gradient(95deg, #b45309 0%, #d97706 52%, #9a3412 100%)',
      arrowClass: LIGHT_ARROW_CLASS,
    },
  },
];

const SLIDE_INTERVAL_MS = 5000;

export function ExploreBannerSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [prefersReduced, setPrefersReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => {
      setPrefersReduced(mq.matches);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (prefersReduced || isHovered) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % BANNER_SLIDES.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [prefersReduced, isHovered]);

  function goPrev() {
    setActiveIndex(
      (prev) => (prev - 1 + BANNER_SLIDES.length) % BANNER_SLIDES.length,
    );
  }

  function goNext() {
    setActiveIndex((prev) => (prev + 1) % BANNER_SLIDES.length);
  }

  const activePalette = BANNER_SLIDES[activeIndex].palette;

  return (
    <section
      aria-label="Featured hotels, rooms and stays"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative h-[340px] w-full overflow-hidden bg-[#0f172a] sm:h-[400px] lg:h-[440px]"
    >
      {/* Cross-fading WebP room & stay slides with matched per-slide atmospheric scrim */}
      {BANNER_SLIDES.map((slide, idx) => {
        const isActive = idx === activeIndex;
        return (
          <div
            key={slide.src}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              isActive ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <img
              src={slide.src}
              alt={slide.alt}
              loading={idx === 0 ? 'eager' : 'lazy'}
              decoding="async"
              style={{ objectPosition: slide.position }}
              className={`h-full w-full object-cover ${
                !prefersReduced && isActive ? 'se-ken-burns' : ''
              }`}
            />
            <div
              aria-hidden="true"
              style={{ background: slide.palette.scrim }}
              className="pointer-events-none absolute inset-0"
            />
          </div>
        );
      })}

      {/* Centered Headline with photo-matched font color, shadow & accent gradient */}
      <div className="relative z-10 mx-auto flex h-full w-full max-w-[1280px] flex-col items-center justify-center px-14 pb-10 pt-6 text-center sm:px-16 sm:pb-12 sm:pt-8">
        <h1
          style={{
            color: activePalette.headingColor,
            textShadow: activePalette.headingShadow,
          }}
          className="font-modern text-[clamp(1.75rem,4.7vw,3.75rem)] font-bold leading-[1.08] tracking-[-0.03em] transition-[color,text-shadow] duration-700 ease-in-out"
        >
          Where would you like to{' '}
          <span
            className="inline-block bg-clip-text pr-1.5 font-normal italic text-transparent transition-all duration-700 ease-in-out"
            style={{
              backgroundImage: activePalette.accentGradient,
              fontFamily: 'var(--font-serif-italic)',
              fontSize: '1.18em',
            }}
          >
            stay
          </span>
          ?
        </h1>
        <p
          style={{
            color: activePalette.subtitleColor,
            textShadow: activePalette.subtitleShadow,
          }}
          className="mt-3 max-w-2xl text-sm font-semibold leading-6 transition-[color,text-shadow] duration-700 ease-in-out sm:text-base"
        >
          Browse handpicked rooms and destinations across India and book in minutes.
        </p>
      </div>

      {/* Left & Right glass arrows adapted to slide brightness */}
      <button
        type="button"
        onClick={goPrev}
        aria-label="Previous banner slide"
        className={`btn-press absolute left-2.5 top-[44%] z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border backdrop-blur-md transition duration-500 focus:outline-none focus-visible:ring-2 sm:left-5 sm:top-1/2 sm:h-11 sm:w-11 ${activePalette.arrowClass}`}
      >
        <ChevronLeft className="h-4.5 w-4.5 sm:h-5 sm:w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={goNext}
        aria-label="Next banner slide"
        className={`btn-press absolute right-2.5 top-[44%] z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border backdrop-blur-md transition duration-500 focus:outline-none focus-visible:ring-2 sm:right-5 sm:top-1/2 sm:h-11 sm:w-11 ${activePalette.arrowClass}`}
      >
        <ChevronRight className="h-4.5 w-4.5 sm:h-5 sm:w-5" aria-hidden="true" />
      </button>
    </section>
  );
}
