import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { BackToTopButton } from './components/common/BackToTopButton';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { Footer } from './components/layout/Footer';
import { ManagerRoute } from './components/layout/ManagerRoute';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { Navbar } from './components/layout/Navbar';
import { PageTransition } from './components/layout/PageTransition';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { ToastViewport } from './components/common/ToastViewport';
import { AuthProvider } from './context/AuthContext';
import { SmoothScrollProvider } from './context/SmoothScrollContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';

const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage })),
);
const DestinationsPage = lazy(() =>
  import('./pages/DestinationsPage').then((m) => ({
    default: m.DestinationsPage,
  })),
);
const StateShowcasePage = lazy(() =>
  import('./pages/StateShowcasePage').then((m) => ({
    default: m.StateShowcasePage,
  })),
);
const SearchResultsPage = lazy(() =>
  import('./pages/SearchResultsPage').then((m) => ({
    default: m.SearchResultsPage,
  })),
);
const HotelDetailsPage = lazy(() =>
  import('./pages/HotelDetailsPage').then((m) => ({
    default: m.HotelDetailsPage,
  })),
);
const BookingCheckoutPage = lazy(() =>
  import('./pages/BookingCheckoutPage').then((m) => ({
    default: m.BookingCheckoutPage,
  })),
);
const PaymentSuccessPage = lazy(() =>
  import('./pages/PaymentSuccessPage').then((m) => ({
    default: m.PaymentSuccessPage,
  })),
);
const PaymentFailurePage = lazy(() =>
  import('./pages/PaymentFailurePage').then((m) => ({
    default: m.PaymentFailurePage,
  })),
);
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const SignupPage = lazy(() =>
  import('./pages/SignupPage').then((m) => ({ default: m.SignupPage })),
);
const MyBookingsPage = lazy(() =>
  import('./pages/MyBookingsPage').then((m) => ({ default: m.MyBookingsPage })),
);
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })),
);
const ManagerHotelsPage = lazy(() =>
  import('./pages/ManagerHotelsPage').then((m) => ({
    default: m.ManagerHotelsPage,
  })),
);
const ManagerHotelDetailsPage = lazy(() =>
  import('./pages/ManagerHotelDetailsPage').then((m) => ({
    default: m.ManagerHotelDetailsPage,
  })),
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

function RouteLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[55vh] flex-col items-center justify-center gap-3 text-[var(--se-text-muted)]"
    >
      <Loader2
        className="h-6 w-6 animate-spin text-[var(--se-brand)]"
        aria-hidden="true"
      />
      <p className="text-sm font-medium">Loading page...</p>
    </div>
  );
}

const AUTH_PATHS = new Set(['/login', '/signup']);

function AppLayout() {
  const { pathname } = useLocation();
  const isAuthPage = AUTH_PATHS.has(pathname);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--se-bg)] text-[var(--se-text)] transition-colors duration-200">
      <a
        href="#main-content"
        className="skip-link rounded-full bg-[var(--se-brand)] px-5 py-2.5 text-sm font-semibold text-white shadow-lg"
      >
        Skip to main content
      </a>
      {!isAuthPage && <Navbar />}
      <div
        id="main-content"
        tabIndex={-1}
        className="flex flex-1 flex-col focus:outline-none"
      >
        <PageTransition>
          <Suspense fallback={<RouteLoadingFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/destinations" element={<DestinationsPage />} />
              <Route
                path="/destinations/:slug"
                element={<StateShowcasePage />}
              />
              <Route
                path="/hotels/search"
                element={<SearchResultsPage />}
              />
              <Route
                path="/hotels/:hotelId"
                element={<HotelDetailsPage />}
              />
              <Route
                path="/bookings/:bookingId"
                element={
                  <ProtectedRoute>
                    <BookingCheckoutPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/payments/success"
                element={
                  <ProtectedRoute>
                    <PaymentSuccessPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/payments/failure"
                element={
                  <ProtectedRoute>
                    <PaymentFailurePage />
                  </ProtectedRoute>
                }
              />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route
                path="/my-bookings"
                element={
                  <ProtectedRoute>
                    <MyBookingsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/manager"
                element={
                  <ManagerRoute>
                    <ManagerHotelsPage />
                  </ManagerRoute>
                }
              />
              <Route
                path="/manager/hotels/:hotelId"
                element={
                  <ManagerRoute>
                    <ManagerHotelDetailsPage />
                  </ManagerRoute>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </PageTransition>
      </div>
      {!isAuthPage && (
        <div className="bg-[#0f172a] pb-20 md:pb-0">
          <Footer />
        </div>
      )}
      {!isAuthPage && <MobileBottomNav />}
      {!isAuthPage && <BackToTopButton />}
      <ToastViewport />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <BrowserRouter>
            <MotionConfig reducedMotion="user">
              <SmoothScrollProvider>
                <AuthProvider>
                  <AppLayout />
                </AuthProvider>
              </SmoothScrollProvider>
            </MotionConfig>
          </BrowserRouter>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
