import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Building2,
  CalendarCheck2,
  Compass,
  Home,
  Loader2,
  LogOut,
  Menu,
  Moon,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useScrollLock, useSmoothScroll } from '../context/useSmoothScroll';
import { useTheme } from '../context/useTheme';
import { useToast } from '../context/useToast';
import { formatRoleLabel, hasHotelManagerRole } from '../lib/jwt';
import { ApiRequestError } from '../types/api';

export function Navbar() {
  const { user, roles, isAuthenticated, isInitializing, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const logoutInFlightRef = useRef(false);

  const isExploreActive = location.pathname.startsWith('/hotels');
  const isHomePage = location.pathname === '/';
  const isHotelManager = isAuthenticated && hasHotelManagerRole(roles);
  const { scrollTo } = useSmoothScroll();
  useScrollLock(mobileOpen);

  const primaryRole = roles.length > 0 ? formatRoleLabel(roles[0]) : null;
  const displayName = user?.name?.trim() || user?.email || 'Account';
  const shortName = displayName.split(/\s+/)[0] || displayName;
  const initial = displayName.charAt(0).toUpperCase();

  useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 24);
    }
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  async function handleLogout() {
    if (logoutInFlightRef.current) return;
    logoutInFlightRef.current = true;
    setIsLoggingOut(true);
    try {
      await logout();
      setMobileOpen(false);
      showToast('You have been logged out.', 'success');
      navigate('/');
    } catch (err) {
      const message =
        err instanceof ApiRequestError
          ? err.message
          : 'Failed to log out. Please try again.';
      showToast(message, 'error');
    } finally {
      logoutInFlightRef.current = false;
      setIsLoggingOut(false);
    }
  }

  const linkClass = (isActive: boolean) =>
    `se-nav-glow inline-flex items-center whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8475f] ${
      isActive
        ? 'bg-white/15 text-white'
        : 'text-white/80 hover:bg-white/10 hover:text-white'
    }`;

  const iconBtnClass =
    'flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/12 bg-[#1c1c1e]/92 text-white/85 shadow-[0_12px_34px_-10px_rgba(0,0,0,0.48)] backdrop-blur-md transition hover:bg-[#1c1c1e] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8475f]';

  const headerPositionClass = isHomePage
    ? isScrolled
      ? 'fixed inset-x-0 top-0 pt-3'
      : 'fixed inset-x-0 top-0 pt-6 sm:pt-7 lg:pt-8'
    : 'sticky top-0 py-2';

  return (
    <header
      className={`pointer-events-none z-40 px-3 transition-all duration-200 sm:px-5 ${headerPositionClass}`}
    >
      <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-3 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        {/* Left spacer on lg+ keeps the main dark pill dead-center */}
        <div className="hidden lg:block" aria-hidden="true" />

        {/* Centered floating dark navigation pill */}
        <nav
          aria-label="Primary navigation"
          className={`pointer-events-auto flex h-[56px] w-full items-center justify-between gap-2 rounded-full border border-white/12 bg-[#1c1c1e]/92 p-1.5 backdrop-blur-md transition-all duration-200 max-md:mx-auto max-md:max-w-[540px] md:w-fit lg:justify-self-center ${
            isScrolled || mobileOpen
              ? 'shadow-[0_18px_42px_-12px_rgba(0,0,0,0.62)] ring-1 ring-white/10'
              : 'shadow-[0_12px_34px_-10px_rgba(0,0,0,0.48)]'
          }`}
        >
          {/* Left white circular StayEase emblem */}
          <Link
            to="/"
            aria-label="StayEase home"
            title="StayEase"
            onClick={(event) => {
              setMobileOpen(false);
              if (isHomePage) {
                event.preventDefault();
                scrollTo(0);
              }
            }}
            className="group flex shrink-0 items-center gap-2.5 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8475f]"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#18181b] shadow-sm transition-transform duration-200 group-hover:scale-105 group-hover:text-[#e8475f]">
              <Home className="h-5 w-5 stroke-[2.2]" aria-hidden="true" />
            </span>
            <span className="font-display text-base font-semibold tracking-tight text-white md:hidden">
              Stay<span className="text-[#e8475f]">Ease</span>
            </span>
          </Link>

          {/* Desktop middle navigation options */}
          <div className="hidden items-center gap-0.5 pl-2 pr-3 md:flex lg:gap-1 lg:pl-3 lg:pr-4">
            <Link
              to="/hotels/search"
              aria-current={isExploreActive ? 'page' : undefined}
              className={linkClass(isExploreActive)}
            >
              Explore
            </Link>

            {isHomePage && (
              <a
                href="#sunset-showcase"
                onClick={(event) => {
                  event.preventDefault();
                  scrollTo('#sunset-showcase', { offset: -76 });
                }}
                className={linkClass(false)}
              >
                Destinations
              </a>
            )}

            {isHomePage && !isAuthenticated && (
              <>
                <a
                  href="#why-stayease"
                  onClick={(event) => {
                    event.preventDefault();
                    scrollTo('#why-stayease', { offset: -76 });
                  }}
                  className={`hidden xl:inline-flex ${linkClass(false)}`}
                >
                  Why StayEase
                </a>
                <a
                  href="#how-it-works"
                  onClick={(event) => {
                    event.preventDefault();
                    scrollTo('#how-it-works', { offset: -76 });
                  }}
                  className={`hidden xl:inline-flex ${linkClass(false)}`}
                >
                  How it works
                </a>
              </>
            )}

            {isAuthenticated && (
              <NavLink
                to="/my-bookings"
                className={({ isActive }) => linkClass(isActive)}
              >
                My Bookings
              </NavLink>
            )}

            {isHotelManager && (
              <NavLink
                to="/manager"
                className={({ isActive }) => linkClass(isActive)}
              >
                Manager
              </NavLink>
            )}

            {!isInitializing && !isAuthenticated && (
              <Link to="/login" className={linkClass(false)}>
                Log in
              </Link>
            )}
          </div>

          {/* Mobile right controls inside the floating pill */}
          <div className="flex items-center gap-1 pr-0.5 md:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
              }
              className="btn-press flex h-10 w-10 items-center justify-center rounded-full text-white/85 transition hover:bg-white/10 hover:text-white"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              className="btn-press flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#18181b] shadow-sm transition hover:bg-white/90"
            >
              {mobileOpen ? (
                <X className="h-4.5 w-4.5" aria-hidden="true" />
              ) : (
                <Menu className="h-4.5 w-4.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </nav>

        {/* Separate right-side desktop controls (no logout icon) */}
        <div className="pointer-events-auto hidden shrink-0 items-center gap-2.5 justify-self-end md:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className={`btn-press ${iconBtnClass}`}
          >
            {theme === 'dark' ? (
              <Sun className="h-4.5 w-4.5" aria-hidden="true" />
            ) : (
              <Moon className="h-4.5 w-4.5" aria-hidden="true" />
            )}
          </button>

          {isInitializing ? (
            <div className="h-11 w-28 animate-pulse rounded-full border border-white/12 bg-[#1c1c1e]/75" />
          ) : isAuthenticated && user ? (
            <Link
              to="/profile"
              className="btn-press inline-flex h-[52px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full border border-black/10 bg-white pl-2 pr-5 text-sm font-semibold text-[#18181b] shadow-[0_12px_34px_-10px_rgba(0,0,0,0.32)] transition hover:bg-white/92 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8475f]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e8475f] text-sm font-bold text-white">
                {initial}
              </span>
              <span className="max-w-[120px] truncate">{shortName}</span>
            </Link>
          ) : (
            <Link
              to="/signup"
              className="btn-press inline-flex h-[52px] shrink-0 items-center justify-center whitespace-nowrap rounded-full border border-black/10 bg-white px-6 text-sm font-semibold text-[#18181b] shadow-[0_12px_34px_-10px_rgba(0,0,0,0.32)] transition hover:bg-white/92 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8475f]"
            >
              Sign up
            </Link>
          )}
        </div>
      </div>

      {/* Smooth CSS mobile menu drawer */}
      <div
        data-open={mobileOpen}
        aria-hidden={!mobileOpen}
        className="se-collapse pointer-events-auto mx-auto mt-2 w-full max-w-[540px] md:hidden"
      >
        <div className="se-collapse-inner">
          <div
            data-lenis-prevent
            className="max-h-[calc(100vh-96px)] overflow-y-auto rounded-3xl border border-white/12 bg-[#1c1c1e]/95 p-3 text-white shadow-[0_24px_48px_-14px_rgba(0,0,0,0.65)] backdrop-blur-md"
          >
            <div className="flex flex-col gap-1">
              <Link
                to="/hotels/search"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm font-medium text-white hover:bg-white/10"
              >
                <Compass
                  className="h-4 w-4 text-[#e8475f]"
                  aria-hidden="true"
                />
                Explore stays
              </Link>

              {isHomePage && (
                <>
                  <a
                    href="#sunset-showcase"
                    onClick={(event) => {
                      event.preventDefault();
                      setMobileOpen(false);
                      window.setTimeout(
                        () => scrollTo('#sunset-showcase', { offset: -76 }),
                        40,
                      );
                    }}
                    className="flex min-h-[44px] items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm font-medium text-white hover:bg-white/10"
                  >
                    Destinations
                  </a>
                  <a
                    href="#how-it-works"
                    onClick={(event) => {
                      event.preventDefault();
                      setMobileOpen(false);
                      window.setTimeout(
                        () => scrollTo('#how-it-works', { offset: -76 }),
                        40,
                      );
                    }}
                    className="flex min-h-[44px] items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm font-medium text-white hover:bg-white/10"
                  >
                    How it works
                  </a>
                </>
              )}

              {isAuthenticated && user ? (
                <>
                  <Link
                    to="/my-bookings"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm font-medium text-white hover:bg-white/10"
                  >
                    <CalendarCheck2
                      className="h-4 w-4 text-[#e8475f]"
                      aria-hidden="true"
                    />
                    My Bookings
                  </Link>
                  {isHotelManager && (
                    <Link
                      to="/manager"
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-[44px] items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm font-medium text-white hover:bg-white/10"
                    >
                      <Building2
                        className="h-4 w-4 text-[#e8475f]"
                        aria-hidden="true"
                      />
                      Manager Dashboard
                    </Link>
                  )}
                  <Link
                    to="/profile"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm font-medium text-white hover:bg-white/10"
                  >
                    <User
                      className="h-4 w-4 text-[#e8475f]"
                      aria-hidden="true"
                    />
                    <span>{displayName}</span>
                    {primaryRole && (
                      <span className="ml-auto rounded-full bg-white/15 px-2 py-0.5 text-xs font-semibold text-white">
                        {primaryRole}
                      </span>
                    )}
                  </Link>
                  <button
                    type="button"
                    disabled={isLoggingOut}
                    onClick={() => void handleLogout()}
                    className="mt-1 flex min-h-[44px] items-center gap-2.5 rounded-2xl border border-white/15 bg-white/[0.08] px-3.5 py-2.5 text-left text-sm font-medium text-white hover:bg-white/15 disabled:opacity-60"
                  >
                    {isLoggingOut ? (
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                    )}
                    {isLoggingOut ? 'Logging out...' : 'Log out'}
                  </button>
                </>
              ) : (
                <div className="mt-2 grid grid-cols-2 gap-2.5">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center justify-center rounded-full border border-white/20 bg-white/[0.08] px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-white/15"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center justify-center rounded-full bg-white px-4 py-2.5 text-center text-sm font-semibold text-[#18181b] hover:bg-white/92"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
