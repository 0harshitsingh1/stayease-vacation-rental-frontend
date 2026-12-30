import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Building2,
  CalendarCheck2,
  Home,
  LayoutGrid,
  Search,
  User,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useSmoothScroll } from '../context/useSmoothScroll';
import { hasHotelManagerRole } from '../lib/jwt';

/**
 * Mobile-only (< md) fixed bottom navigation bar with a raised center coral
 * Search/Explore button, mirroring modern mobile travel-app navigation.
 * Hidden on auth pages and hotel details pages (where the mobile Book bar sits).
 */
export function MobileBottomNav() {
  const { isAuthenticated, roles } = useAuth();
  const { scrollTo } = useSmoothScroll();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isHotelManager = isAuthenticated && hasHotelManagerRole(roles);
  const { pathname } = location;

  // Hide where another full-screen/bottom bar owns the viewport.
  const isHidden =
    pathname === '/login' ||
    pathname === '/signup' ||
    /^\/hotels\/\d+/.test(pathname);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  if (isHidden) {
    return null;
  }

  const isHomeActive = pathname === '/';
  const isBookingsActive = pathname === '/my-bookings';
  const isSearchActive = pathname === '/hotels/search';
  const isManagerActive = pathname.startsWith('/manager');
  const isProfileActive =
    pathname === '/profile' || (!isAuthenticated && pathname === '/login');

  const iconWrapClass = (active: boolean) =>
    `flex h-11 w-11 flex-col items-center justify-center rounded-2xl transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8475f] ${
      active
        ? 'text-[var(--se-brand-text)]'
        : 'text-[var(--se-text-muted)] hover:text-[var(--se-text)]'
    }`;

  return (
    <>
      {/* Optional quick-explore popover sheet for Guests / Logged-out 4th grid icon */}
      {drawerOpen && !isHotelManager && (
        <div
          role="dialog"
          aria-label="Quick destinations"
          className="fixed inset-x-3 bottom-[84px] z-40 rounded-2xl border border-[var(--se-border)] bg-[var(--se-surface)]/95 p-3 shadow-[0_18px_42px_-12px_rgba(15,23,42,0.35)] backdrop-blur-md md:hidden"
        >
          <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-[var(--se-text-muted)]">
            Quick links
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Link
              to="/#sunset-showcase"
              onClick={(event) => {
                setDrawerOpen(false);
                if (pathname === '/') {
                  event.preventDefault();
                  scrollTo('#sunset-showcase', { offset: -76 });
                }
              }}
              className="flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] px-3 text-sm font-medium text-[var(--se-text)]"
            >
              Destinations
            </Link>
            <Link
              to="/hotels/search"
              onClick={() => setDrawerOpen(false)}
              className="flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] px-3 text-sm font-medium text-[var(--se-text)]"
            >
              All stays
            </Link>
            {!isAuthenticated ? (
              <>
                <Link
                  to="/login"
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] px-3 text-sm font-medium text-[var(--se-text)]"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-[44px] items-center justify-center rounded-xl bg-[var(--se-brand-cta)] px-3 text-sm font-semibold text-white"
                >
                  Sign up
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/my-bookings"
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] px-3 text-sm font-medium text-[var(--se-text)]"
                >
                  My Bookings
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] px-3 text-sm font-medium text-[var(--se-text)]"
                >
                  Profile
                </Link>
              </>
            )}
          </div>
        </div>
      )}

      {/* Fixed Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--se-border)] bg-[var(--se-surface)]/95 px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_28px_-12px_rgba(15,23,42,0.14)] backdrop-blur-md md:hidden dark:bg-[#172033]/95 dark:shadow-[0_-10px_28px_-12px_rgba(0,0,0,0.45)]"
      >
        <div className="mx-auto grid h-16 max-w-md grid-cols-5 items-center justify-items-center">
          {/* 1. Home */}
          <Link
            to="/"
            aria-label="Home"
            aria-current={isHomeActive ? 'page' : undefined}
            className={iconWrapClass(isHomeActive)}
          >
            <Home
              className={`h-[22px] w-[22px] ${isHomeActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`}
              aria-hidden="true"
            />
          </Link>

          {/* 2. My Bookings */}
          <Link
            to="/my-bookings"
            aria-label="My Bookings"
            aria-current={isBookingsActive ? 'page' : undefined}
            className={iconWrapClass(isBookingsActive)}
          >
            <CalendarCheck2
              className={`h-[22px] w-[22px] ${isBookingsActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`}
              aria-hidden="true"
            />
          </Link>

          {/* 3. Center raised coral Explore / Search circle */}
          <Link
            to="/hotels/search"
            aria-label="Search stays"
            aria-current={isSearchActive ? 'page' : undefined}
            className="btn-press -mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-[#e8475f] text-white shadow-[0_8px_22px_-4px_rgba(232,71,95,0.55)] ring-4 ring-[var(--se-bg)] transition-transform duration-150 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8475f] focus-visible:ring-offset-2"
          >
            <Search className="h-6 w-6 stroke-[2.3]" aria-hidden="true" />
          </Link>

          {/* 4. Manager (for managers) OR Quick grid menu */}
          {isHotelManager ? (
            <Link
              to="/manager"
              aria-label="Manager Dashboard"
              aria-current={isManagerActive ? 'page' : undefined}
              className={iconWrapClass(isManagerActive)}
            >
              <Building2
                className={`h-[22px] w-[22px] ${isManagerActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`}
                aria-hidden="true"
              />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              aria-expanded={drawerOpen}
              aria-label="More navigation links"
              className={iconWrapClass(drawerOpen)}
            >
              <LayoutGrid
                className={`h-[22px] w-[22px] ${drawerOpen ? 'stroke-[2.4]' : 'stroke-[1.9]'}`}
                aria-hidden="true"
              />
            </button>
          )}

          {/* 5. Profile / Log in */}
          <Link
            to={isAuthenticated ? '/profile' : '/login'}
            aria-label={isAuthenticated ? 'Profile' : 'Log in'}
            aria-current={isProfileActive ? 'page' : undefined}
            className={iconWrapClass(isProfileActive)}
          >
            <User
              className={`h-[22px] w-[22px] ${isProfileActive ? 'fill-current stroke-[2.2]' : 'stroke-[1.9]'}`}
              aria-hidden="true"
            />
          </Link>
        </div>
      </nav>
    </>
  );
}
