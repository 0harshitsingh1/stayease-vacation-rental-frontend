import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { hasHotelManagerRole } from '../../utils/jwt';
import { BrandLogo } from '../common/BrandLogo';

export function Footer() {
  const { isAuthenticated, roles } = useAuth();
  const isHotelManager = isAuthenticated && hasHotelManagerRole(roles);

  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#0f172a] text-[#f1f5f9]">
      <div className="se-container py-16">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <Link to="/" className="group inline-flex rounded-xl">
              <BrandLogo inverted />
            </Link>
            <p className="mt-4 max-w-md text-sm leading-6 text-[#cbd5e1]">
              Search hotels by city, dates, and rooms with live INR pricing,
              hold rooms during checkout, pay securely with Stripe, and manage
              confirmed reservations in one place.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#94a3b8]">
              Explore
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-[#e2e8f0]">
              <li>
                <Link to="/" className="transition hover:text-[#fda4af]">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/hotels/search"
                  className="transition hover:text-[#fda4af]"
                >
                  Search stays
                </Link>
              </li>
              <li>
                <Link
                  to="/destinations"
                  className="transition hover:text-[#fda4af]"
                >
                  Destinations
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#94a3b8]">
              Account
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-[#e2e8f0]">
              {isAuthenticated ? (
                <>
                  <li>
                    <Link
                      to="/my-bookings"
                      className="transition hover:text-[#fda4af]"
                    >
                      My Bookings
                    </Link>
                  </li>
                  {isHotelManager && (
                    <li>
                      <Link
                        to="/manager"
                        className="transition hover:text-[#fda4af]"
                      >
                        Manager Dashboard
                      </Link>
                    </li>
                  )}
                  <li>
                    <Link
                      to="/profile"
                      className="transition hover:text-[#fda4af]"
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
                      className="transition hover:text-[#fda4af]"
                    >
                      Log in
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/signup"
                      className="transition hover:text-[#fda4af]"
                    >
                      Sign up
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#94a3b8]">
          <p>© {new Date().getFullYear()} StayEase</p>
          <p>Rates displayed in Indian Rupees (INR)</p>
        </div>
      </div>
    </footer>
  );
}
