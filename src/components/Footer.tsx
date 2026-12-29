import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const { isAuthenticated } = useAuth();

  return (
    <footer className="mt-24 border-t border-white/10 bg-[#1c1616] text-[#f5ece7]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <Link to="/" className="group inline-flex rounded-xl">
              <BrandLogo inverted />
            </Link>
            <p className="font-display mt-5 max-w-md text-xl font-normal leading-relaxed text-[#f5ece7]/90">
              Quiet coastal villas, sunlit courtyards, and mountain retreats —
              booked with calm clarity.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#c7b5b0]">
              Explore
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-[#e8dcd6]">
              <li>
                <Link
                  to="/"
                  className="transition hover:text-[var(--se-brand)]"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/hotels/search"
                  className="transition hover:text-[var(--se-brand)]"
                >
                  Search stays
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#c7b5b0]">
              Account
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-[#e8dcd6]">
              {isAuthenticated ? (
                <>
                  <li>
                    <Link
                      to="/my-bookings"
                      className="transition hover:text-[var(--se-brand)]"
                    >
                      My Bookings
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/profile"
                      className="transition hover:text-[var(--se-brand)]"
                    >
                      Profile
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link
                      to="/login"
                      className="transition hover:text-[var(--se-brand)]"
                    >
                      Log in
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/signup"
                      className="transition hover:text-[var(--se-brand)]"
                    >
                      Create account
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#b8a8a5]">
          <p>© {new Date().getFullYear()} StayEase. All rights reserved.</p>
          <p>All rates displayed in Indian Rupees (INR)</p>
        </div>
      </div>
    </footer>
  );
}
