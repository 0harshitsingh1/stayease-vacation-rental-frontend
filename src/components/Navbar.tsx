import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  CalendarCheck2,
  Compass,
  LogOut,
  Menu,
  Moon,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useTheme } from '../context/useTheme';
import { useToast } from '../context/useToast';
import { formatRoleLabel } from '../lib/jwt';
import { BrandLogo } from './BrandLogo';

export function Navbar() {
  const { user, roles, isAuthenticated, isInitializing, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isExploreActive = location.pathname.startsWith('/hotels');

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

  const primaryRole = roles.length > 0 ? formatRoleLabel(roles[0]) : null;
  const displayName = user?.name?.trim() || user?.email || 'Account';
  const initial = displayName.charAt(0).toUpperCase();

  function handleLogout() {
    logout();
    setMobileOpen(false);
    showToast('Signed out by clearing your in-memory session token.', 'info');
    navigate('/login', { state: { loggedOut: true } });
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-[var(--se-brand-soft)] text-[var(--se-brand)]'
        : 'text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--se-border)] bg-[var(--se-bg)]/90 backdrop-blur-md">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
      >
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="group rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--se-brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--se-bg)]"
        >
          <BrandLogo />
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-1.5 md:flex">
          <Link
            to="/hotels/search"
            aria-current={isExploreActive ? 'page' : undefined}
            className={navLinkClass({ isActive: isExploreActive })}
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            Explore
          </Link>

          {isAuthenticated && (
            <NavLink to="/my-bookings" className={navLinkClass}>
              <CalendarCheck2 className="h-4 w-4" />
              My Bookings
            </NavLink>
          )}
        </div>

        {/* Desktop right controls */}
        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            className="btn-press flex h-10 w-10 items-center justify-center rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] text-[var(--se-text)] hover:bg-[var(--se-surface-soft)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--se-brand)]"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {isInitializing ? (
            <div className="h-10 w-36 animate-pulse rounded-full bg-[var(--se-surface-soft)]" />
          ) : isAuthenticated && user ? (
            <>
              <Link
                to="/profile"
                className="btn-press flex items-center gap-2.5 rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] py-1.5 pl-1.5 pr-3.5 text-sm font-medium text-[var(--se-text)] shadow-xs hover:bg-[var(--se-surface-soft)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--se-brand)]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--se-brand)] text-xs font-semibold text-white">
                  {initial}
                </span>
                <span className="max-w-[140px] truncate">{displayName}</span>
                {primaryRole && (
                  <span className="hidden rounded-full bg-[var(--se-brand-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--se-brand)] lg:inline-flex">
                    {primaryRole}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="btn-press inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] px-3.5 text-sm font-medium text-[var(--se-text)] hover:bg-[var(--se-surface-soft)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--se-brand)]"
              >
                <LogOut className="h-4 w-4" />
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="btn-press rounded-full px-4 py-2 text-sm font-medium text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="btn-press rounded-full bg-[var(--se-brand)] px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[var(--se-brand-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--se-brand)] focus-visible:ring-offset-2"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            className="btn-press flex h-9 w-9 items-center justify-center rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] text-[var(--se-text)]"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="btn-press flex h-9 w-9 items-center justify-center rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] text-[var(--se-text)]"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile menu panel */}
      {mobileOpen && (
        <div className="border-t border-[var(--se-border)] bg-[var(--se-surface)] px-4 py-4 shadow-lg md:hidden">
          <div className="flex flex-col gap-1.5">
            <Link
              to="/hotels/search"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]"
            >
              <Compass className="h-4 w-4 text-[var(--se-brand)]" />
              Explore stays
            </Link>

            {isAuthenticated && user ? (
              <>
                <Link
                  to="/my-bookings"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]"
                >
                  <CalendarCheck2 className="h-4 w-4 text-[var(--se-brand)]" />
                  My Bookings
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]"
                >
                  <User className="h-4 w-4 text-[var(--se-brand)]" />
                  <span>{displayName}</span>
                  {primaryRole && (
                    <span className="ml-auto rounded-full bg-[var(--se-brand-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--se-brand)]">
                      {primaryRole}
                    </span>
                  )}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-1 flex items-center gap-2.5 rounded-xl border border-[var(--se-border)] px-3.5 py-2.5 text-left text-sm font-medium text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]"
                >
                  <LogOut className="h-4 w-4" />
                  Log out
                </button>
              </>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2.5">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full border border-[var(--se-border)] px-4 py-2.5 text-center text-sm font-medium text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full bg-[var(--se-brand)] px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-[var(--se-brand-hover)]"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
