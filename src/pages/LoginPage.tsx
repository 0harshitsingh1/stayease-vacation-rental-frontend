import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { Alert } from '../components/Alert';
import { Button } from '../components/Button';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { useAuth } from '../context/useAuth';
import { useToast } from '../context/useToast';
import { FALLBACK_HOTEL_PHOTOS } from '../lib/stockPhotos';
import { ApiRequestError } from '../types/api';

interface LocationState {
  from?: { pathname?: string; search?: string; hash?: string };
  signupSuccess?: boolean;
  email?: string;
  loggedOut?: boolean;
}

function getRedirectTarget(from?: LocationState['from']): string {
  if (!from?.pathname) {
    return '/profile';
  }
  return `${from.pathname}${from.search ?? ''}${from.hash ?? ''}`;
}

export function LoginPage() {
  const { login, isAuthenticated, isInitializing } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as LocationState | null) ?? null;

  const [email, setEmail] = useState(state?.email ?? '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isInitializing) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--se-brand)]" />
      </div>
    );
  }

  if (isAuthenticated) {
    const redirectTo = getRedirectTarget(state?.from);
    return <Navigate to={redirectTo} replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await login({ email: trimmedEmail, password });
      showToast('Welcome back to StayEase.', 'success');
      const redirectTo = getRedirectTarget(state?.from);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError(err.message);
      } else {
        setError('Unable to log in. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const editorialPhoto = FALLBACK_HOTEL_PHOTOS[0];

  return (
    <main className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-5xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full overflow-hidden rounded-[2rem] border border-[var(--se-border)] bg-[var(--se-surface)] se-shadow-soft lg:grid-cols-[1.05fr_1fr]">
        {/* Editorial Photo Panel */}
        <div className="relative hidden min-h-[520px] overflow-hidden bg-[#231B1B] lg:block">
          <ImageWithFallback
            src={editorialPhoto.url}
            alt={editorialPhoto.alt}
            className="h-full w-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1a1313]/90 via-[#1a1313]/35 to-transparent" />
          <div className="absolute bottom-10 left-10 right-10 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#ff99a8]">
              Welcome back
            </p>
            <h2 className="font-display mt-2 text-3xl font-semibold leading-snug">
              Pick up right where your next getaway began.
            </h2>
            <p className="mt-3 text-sm leading-6 text-white/80">
              Manage your reservations, view transparent INR pricing, and book
              with confidence.
            </p>
          </div>
        </div>

        {/* Form Panel */}
        <div className="flex flex-col justify-center p-7 sm:p-10">
          <div>
            <h1 className="font-display text-3xl font-semibold text-[var(--se-text)]">
              Log in to StayEase
            </h1>
            <p className="mt-1.5 text-sm text-[var(--se-text-muted)]">
              Enter your email and password to continue.
            </p>
          </div>

          <div className="mt-5 space-y-3">
            {state?.signupSuccess && !error && (
              <Alert variant="success">
                Account created successfully. Log in with your new credentials.
              </Alert>
            )}

            {state?.loggedOut && !error && (
              <Alert variant="info">
                You have been logged out by clearing the in-memory access token.
                Because the backend does not provide a logout endpoint, the
                HttpOnly refresh cookie remains active and reloading the page
                may restore your session until it expires.
              </Alert>
            )}

            {error && <Alert variant="error">{error}</Alert>}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--se-text-muted)]"
              >
                Email
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 block w-full rounded-xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] px-4 py-2.5 text-sm text-[var(--se-text)] placeholder:text-[var(--se-text-muted)]/60 transition focus:border-[var(--se-brand)] focus:bg-[var(--se-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--se-brand)]/20"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--se-text-muted)]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className="block w-full rounded-xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] py-2.5 pl-4 pr-11 text-sm text-[var(--se-text)] placeholder:text-[var(--se-text-muted)]/60 transition focus:border-[var(--se-brand)] focus:bg-[var(--se-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--se-brand)]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 flex items-center px-3.5 text-[var(--se-text-muted)] transition hover:text-[var(--se-text)]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isSubmitting}
              className="mt-2 w-full"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Logging in...
                </>
              ) : (
                'Log in'
              )}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[var(--se-text-muted)]">
            Don&apos;t have an account?{' '}
            <Link
              to="/signup"
              className="font-semibold text-[var(--se-brand)] hover:underline"
            >
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
