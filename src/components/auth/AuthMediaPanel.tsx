import { useEffect, useState } from 'react';
import { BrandLogo } from '../common/BrandLogo';

const VIDEO_SRC = '/videos/login.mp4';
const POSTER_SRC = '/videos/login-poster.jpg';

/**
 * Full-height desktop left media panel (~35% width) for Login & Signup pages.
 * - Hidden completely on mobile (< 1024px) and NEVER loads the video on mobile.
 * - On desktop (>= 1024px) with motion allowed, plays /videos/login.mp4
 *   continuously (autoplay, muted, loop, playsInline, object-cover).
 * - Falls back seamlessly to the poster image if /videos/login.mp4 is missing,
 *   fails to load, or prefers-reduced-motion is enabled.
 */
export function AuthMediaPanel() {
  const [isDesktop, setIsDesktop] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const desktopQuery = window.matchMedia('(min-width: 1024px)');
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    function sync() {
      setIsDesktop(desktopQuery.matches);
      setPrefersReducedMotion(reducedQuery.matches);
    }

    sync();
    desktopQuery.addEventListener('change', sync);
    reducedQuery.addEventListener('change', sync);
    return () => {
      desktopQuery.removeEventListener('change', sync);
      reducedQuery.removeEventListener('change', sync);
    };
  }, []);

  const shouldRenderVideo = isDesktop && !prefersReducedMotion && !videoFailed;

  return (
    <aside
      aria-label="StayEase welcome showcase"
      className="relative hidden min-h-screen overflow-hidden bg-[#0f172a] lg:block"
    >
      {/* Always-present poster fallback */}
      <img
        src={POSTER_SRC}
        alt="Luxury home terrace with loungers overlooking the ocean and bright sky"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Video mounted strictly on desktop when reduced motion is not preferred */}
      {shouldRenderVideo && (
        <video
          src={VIDEO_SRC}
          poster={POSTER_SRC}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          onLoadedData={() => setVideoReady(true)}
          onCanPlay={() => setVideoReady(true)}
          onError={() => {
            setVideoReady(false);
            setVideoFailed(true);
          }}
          className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-500 ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Dark readability overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[#090c14]/55"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#090c14]/45 via-transparent to-[#090c14]/65"
      />

      {/* Centered brand mark & tagline */}
      <div className="relative z-10 flex h-full min-h-screen flex-col items-center justify-center px-8 text-center">
        <BrandLogo inverted size="lg" />
        <p className="font-display mt-5 max-w-xs text-2xl font-bold leading-snug tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)] xl:text-3xl">
          Welcome back to your perfect stay
        </p>
      </div>
    </aside>
  );
}
