import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import {
  SmoothScrollContext,
  type ScrollToOptions,
  type SmoothScrollContextValue,
} from '../hooks/useSmoothScroll';

const DEFAULT_HEADER_OFFSET = -80;

function shouldUseLenis(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  const prefersReduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  if (prefersReduced) {
    return false;
  }
  // Keep native touch scrolling on mobile / coarse-pointer devices
  const isTouchOrMobile = window.matchMedia(
    '(max-width: 767px), (pointer: coarse)',
  ).matches;
  return !isTouchOrMobile;
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const lockCountRef = useRef(0);
  const savedOverflowRef = useRef<{ html: string; body: string } | null>(null);
  const location = useLocation();

  const applyScrollLock = useCallback((locked: boolean) => {
    const html = document.documentElement;
    const body = document.body;

    if (locked) {
      if (!savedOverflowRef.current) {
        savedOverflowRef.current = {
          html: html.style.overflow,
          body: body.style.overflow,
        };
      }
      html.style.overflow = 'hidden';
      body.style.overflow = 'hidden';
      lenisRef.current?.stop();
    } else {
      if (savedOverflowRef.current) {
        html.style.overflow = savedOverflowRef.current.html;
        body.style.overflow = savedOverflowRef.current.body;
        savedOverflowRef.current = null;
      } else {
        html.style.overflow = '';
        body.style.overflow = '';
      }
      lenisRef.current?.start();
    }
  }, []);

  const lockScroll = useCallback(() => {
    lockCountRef.current += 1;
    if (lockCountRef.current === 1) {
      applyScrollLock(true);
    }
  }, [applyScrollLock]);

  const unlockScroll = useCallback(() => {
    if (lockCountRef.current === 0) {
      return;
    }
    lockCountRef.current -= 1;
    if (lockCountRef.current === 0) {
      applyScrollLock(false);
    }
  }, [applyScrollLock]);

  // Mount/unmount Lenis responsively when motion or viewport preferences change
  useEffect(() => {
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileQuery = window.matchMedia(
      '(max-width: 767px), (pointer: coarse)',
    );

    function syncLenis() {
      if (shouldUseLenis()) {
        if (!lenisRef.current) {
          const instance = new Lenis({
            autoRaf: true,
            lerp: 0.085,
            smoothWheel: true,
            syncTouch: false,
            wheelMultiplier: 0.95,
          });
          if (lockCountRef.current > 0) {
            instance.stop();
          }
          lenisRef.current = instance;
        }
      } else if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
    }

    syncLenis();
    reducedQuery.addEventListener('change', syncLenis);
    mobileQuery.addEventListener('change', syncLenis);

    return () => {
      reducedQuery.removeEventListener('change', syncLenis);
      mobileQuery.removeEventListener('change', syncLenis);
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
      if (savedOverflowRef.current) {
        document.documentElement.style.overflow = savedOverflowRef.current.html;
        document.body.style.overflow = savedOverflowRef.current.body;
        savedOverflowRef.current = null;
      }
    };
  }, []);

  const scrollTo = useCallback(
    (
      target: string | number | HTMLElement,
      options?: ScrollToOptions,
    ) => {
      const offset = options?.offset ?? DEFAULT_HEADER_OFFSET;
      const prefersReduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;
      const immediate = Boolean(options?.immediate || prefersReduced);
      const lenis = lenisRef.current;

      if (lenis) {
        lenis.scrollTo(target, {
          offset: typeof target === 'number' ? 0 : offset,
          immediate,
          duration: immediate ? 0 : 1.05,
        });
        return;
      }

      if (typeof target === 'number') {
        window.scrollTo({
          top: target,
          behavior: immediate ? 'auto' : 'smooth',
        });
        return;
      }

      const element =
        typeof target === 'string'
          ? document.querySelector<HTMLElement>(target)
          : target;
      if (!element) {
        return;
      }
      const rect = element.getBoundingClientRect();
      const top = Math.max(0, window.scrollY + rect.top + offset);
      window.scrollTo({
        top,
        behavior: immediate ? 'auto' : 'smooth',
      });
    },
    [],
  );

  // Reset scroll position immediately on route changes (preserving hash targets)
  useEffect(() => {
    if (location.hash) {
      return;
    }
    scrollTo(0, { immediate: true });
  }, [location.pathname, location.hash, scrollTo]);

  const value = useMemo<SmoothScrollContextValue>(
    () => ({ scrollTo, lockScroll, unlockScroll }),
    [scrollTo, lockScroll, unlockScroll],
  );

  return (
    <SmoothScrollContext.Provider value={value}>
      {children}
    </SmoothScrollContext.Provider>
  );
}
