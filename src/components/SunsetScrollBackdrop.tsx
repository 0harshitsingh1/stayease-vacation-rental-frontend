import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useEffect, useState } from 'react';

/**
 * Home-page atmospheric backdrop harmonized with StayEase's navy & coral palette:
 * - Thin coral-to-navy progress bar fixed at the top (scaleX only)
 * - Four cross-faded gradient layers (GPU opacity only), keeping crisp contrast
 *   for white headings at every scroll position:
 *     StayEase navy (#0f172a → #172338) → warm coral dusk (#4a2034) →
 *     dusky plum (#2b1e3e) → deep footer navy (#0f172a)
 * - Soft ambient glow that descends gently behind content and fades at night
 * - Lighter effects on mobile and static fallback for prefers-reduced-motion
 */
export function SunsetScrollBackdrop() {
  const prefersReducedMotion = useReducedMotion();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 30,
    restDelta: 0.001,
  });

  // Cross-faded opacity stops aligned cleanly with StayEase navy, coral & plum
  const topNavyOpacity = useTransform(
    smoothProgress,
    [0, 0.16, 0.34],
    [1, 0.85, 0],
  );
  const coralDuskOpacity = useTransform(
    smoothProgress,
    [0.14, 0.34, 0.58],
    [0, 0.95, 0],
  );
  const plumOpacity = useTransform(
    smoothProgress,
    [0.42, 0.64, 0.84],
    [0, 0.95, 0.12],
  );
  const footerNavyOpacity = useTransform(
    smoothProgress,
    [0.64, 0.84, 1],
    [0, 0.92, 1],
  );

  // Subtle ambient warm glow that descends behind the showcase and fades out
  const glowY = useTransform(
    smoothProgress,
    [0, 0.72],
    isMobile ? ['8vh', '62vh'] : ['6vh', '66vh'],
  );
  const glowScale = useTransform(smoothProgress, [0, 0.72], [1, 0.86]);
  const glowOpacity = useTransform(
    smoothProgress,
    [0, 0.16, 0.44, 0.68],
    [0.32, 0.55, 0.38, 0],
  );

  return (
    <>
      {/* Top thin brand-to-navy scroll progress bar */}
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          style={{
            scaleX: smoothProgress,
            backgroundImage:
              'linear-gradient(90deg, #E8475F 0%, #F28B72 42%, #7E4878 74%, #1E293B 100%)',
          }}
          className="pointer-events-none fixed left-0 right-0 top-0 z-[60] h-[3px] origin-left will-change-transform"
        />
      )}

      {/* Fixed cross-fading backdrop behind all home content */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0f172a]"
      >
        {/* Top frame: clean StayEase deep slate navy (seamless behind hero poster & pill navbar) */}
        <motion.div
          style={{
            opacity: prefersReducedMotion ? 1 : topNavyOpacity,
            backgroundImage:
              'linear-gradient(180deg, #0f172a 0%, #152136 52%, #1e283e 100%)',
          }}
          className="absolute inset-0 will-change-[opacity]"
        />

        {!prefersReducedMotion && (
          <>
            {/* Subtle coral-rose twilight stop behind Destinations */}
            <motion.div
              style={{
                opacity: coralDuskOpacity,
                backgroundImage:
                  'linear-gradient(180deg, #271b30 0%, #4d2236 48%, #261b33 100%)',
              }}
              className="absolute inset-0 will-change-[opacity]"
            />

            {/* Dusky plum stop behind Popular Destinations & Why StayEase */}
            <motion.div
              style={{
                opacity: plumOpacity,
                backgroundImage:
                  'linear-gradient(180deg, #241b35 0%, #322146 50%, #181f33 100%)',
              }}
              className="absolute inset-0 will-change-[opacity]"
            />

            {/* Deep StayEase footer navy stop */}
            <motion.div
              style={{
                opacity: footerNavyOpacity,
                backgroundImage:
                  'linear-gradient(180deg, #161f33 0%, #0f172a 56%, #0b1120 100%)',
              }}
              className="absolute inset-0 will-change-[opacity]"
            />
          </>
        )}

        {/* Soft ambient coral/peach radial glow for warmth & depth */}
        {!prefersReducedMotion && (
          <motion.div
            style={{
              y: glowY,
              scale: glowScale,
              opacity: glowOpacity,
              backgroundImage: isMobile
                ? 'radial-gradient(circle, rgba(232,71,95,0.48) 0%, rgba(246,178,107,0.22) 38%, rgba(232,71,95,0) 72%)'
                : 'radial-gradient(circle, rgba(232,71,95,0.42) 0%, rgba(246,178,107,0.2) 36%, rgba(232,71,95,0) 70%)',
            }}
            className={`absolute left-1/2 top-0 -translate-x-1/2 rounded-full will-change-transform ${
              isMobile ? 'h-[260px] w-[260px]' : 'h-[480px] w-[480px]'
            }`}
          />
        )}

        {/* Subtle bottom grounding vignette matching the footer */}
        <div
          className="absolute inset-x-0 bottom-0 h-[36vh]"
          style={{
            backgroundImage:
              'linear-gradient(to top, rgba(15, 23, 42, 0.52), rgba(15, 23, 42, 0))',
          }}
        />
      </div>
    </>
  );
}
