import { useEffect, useRef, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

function getDocumentTitle(pathname: string): string {
  if (pathname === '/') return 'StayEase — Thoughtfully curated stays';
  if (pathname === '/hotels/search') return 'Search Stays · StayEase';
  if (/^\/hotels\/\d+/.test(pathname)) return 'Property Details · StayEase';
  if (/^\/bookings\/\d+/.test(pathname)) return 'Complete Booking · StayEase';
  if (pathname === '/payments/success') return 'Payment Status · StayEase';
  if (pathname === '/payments/failure') return 'Payment Incomplete · StayEase';
  if (pathname === '/my-bookings') return 'My Bookings · StayEase';
  if (pathname === '/manager') return 'Manager Dashboard · StayEase';
  if (/^\/manager\/hotels\/\d+/.test(pathname))
    return 'Manage Hotel · StayEase';
  if (pathname === '/profile') return 'Your Profile · StayEase';
  if (pathname === '/login') return 'Log in · StayEase';
  if (pathname === '/signup') return 'Create Account · StayEase';
  return 'Page Not Found · StayEase';
}

const ROUTE_EASE = [0.22, 1, 0.36, 1] as const;

export function PageTransition({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const isFirstRenderRef = useRef(true);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    document.title = getDocumentTitle(pathname);
    window.scrollTo({ top: 0, behavior: 'auto' });

    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }

    // Move focus to the main landmark after client-side route navigation
    // so keyboard and screen-reader users start at the new page content.
    const mainEl = document.getElementById('main-content');
    mainEl?.focus({ preventScroll: true });
  }, [pathname]);

  if (prefersReducedMotion) {
    return (
      <div key={pathname} className="flex flex-1 flex-col">
        {children}
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.24, ease: ROUTE_EASE }}
        className="flex flex-1 flex-col"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
