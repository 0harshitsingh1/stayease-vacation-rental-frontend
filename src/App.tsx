import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { PageTransition } from './components/PageTransition';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ToastViewport } from './components/ToastViewport';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { BookingCheckoutPage } from './pages/BookingCheckoutPage';
import { HomePage } from './pages/HomePage';
import { HotelDetailsPage } from './pages/HotelDetailsPage';
import { LoginPage } from './pages/LoginPage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PaymentFailurePage } from './pages/PaymentFailurePage';
import { PaymentSuccessPage } from './pages/PaymentSuccessPage';
import { ProfilePage } from './pages/ProfilePage';
import { SearchResultsPage } from './pages/SearchResultsPage';
import { SignupPage } from './pages/SignupPage';

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <BrowserRouter>
            <AuthProvider>
              <div className="flex min-h-screen flex-col bg-[var(--se-bg)] text-[var(--se-text)] transition-colors duration-200">
                <a
                  href="#main-content"
                  className="skip-link rounded-full bg-[var(--se-brand)] px-5 py-2.5 text-sm font-semibold text-white shadow-lg"
                >
                  Skip to main content
                </a>
                <Navbar />
                <div
                  id="main-content"
                  tabIndex={-1}
                  className="flex flex-1 flex-col focus:outline-none"
                >
                  <PageTransition>
                    <Routes>
                      <Route path="/" element={<HomePage />} />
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
                      <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                  </PageTransition>
                </div>
                <Footer />
                <ToastViewport />
              </div>
            </AuthProvider>
          </BrowserRouter>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
