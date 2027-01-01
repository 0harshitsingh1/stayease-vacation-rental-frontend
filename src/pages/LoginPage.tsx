import { useRef, useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Loader2, Moon, Sun } from 'lucide-react';
import { Alert } from '../components/common/Alert';
import { AuthMediaPanel } from '../components/auth/AuthMediaPanel';
import { BrandLogo } from '../components/common/BrandLogo';
import { Button } from '../components/common/Button';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { useToast } from '../hooks/useToast';
import { ApiRequestError } from '../types/api';

interface LocationState {
  from?: { pathname?: string; search?: string; hash?: string };
  signupSuccess?: boolean;
  email?: string;
}

interface LoginFieldErrors {
  email?: string;
  password?: string;
}

function getRedirectTarget(from?: LocationState['from']): string {
  if (
    !from?.pathname ||
    from.pathname === '/login' ||
    from.pathname === '/signup'
  ) {
    return '/profile';
  }
  return `${from.pathname}${from.search ?? ''}${from.hash ?? ''}`;
}

export function LoginPage() {
  const { login, isAuthenticated, isInitializing } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as LocationState | null) ?? null;

  const [email, setEmail] = useState(state?.email ?? '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitInFlightRef = useRef(false);

  if (isInitializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--se-bg)]">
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
    if (submitInFlightRef.current) return;
    setError(null);

    const trimmedEmail = email.trim();
    const nextErrors: LoginFieldErrors = {};

    if (!trimmedEmail) {
      nextErrors.email = 'Enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Enter your password.';
    }

    if (nextErrors.email || nextErrors.password) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    submitInFlightRef.current = true;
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
      submitInFlightRef.current = false;
      setIsSubmitting(false);
    }
  }

  const inputClass = (hasError: boolean) =>
    `mt-1.5 block min-h-[46px] w-full rounded-xl border bg-[var(--se-surface-soft)] px-4 py-2.5 text-base text-[var(--se-text)] placeholder:text-[var(--se-text-muted)]/60 transition focus:bg-[var(--se-surface)] focus:outline-none focus:ring-2 md:text-sm dark:bg-[#161f33] ${
      hasError
        ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
        : 'border-[var(--se-border)] focus:border-[var(--se-brand)] focus:ring-[var(--se-brand)]/20'
    }`;

  return (
    <main className="grid min-h-screen w-full bg-[var(--se-bg)] lg:grid-cols-[35%_65%]">
      {/* Desktop left video panel (~35% wide); hidden and not loaded on mobile */}
      <AuthMediaPanel />

      {/* Right form section (~65% wide) */}
      <section className="relative flex min-h-screen flex-col px-5 py-6 sm:px-10">
        {/* Top bar: Back to home + theme toggle */}
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-sm font-medium text-[var(--se-text-muted)] transition hover:bg-[var(--se-surface-soft)] hover:text-[var(--se-text)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to home
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] text-[var(--se-text-muted)] transition hover:text-[var(--se-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--se-brand)] md:h-9 md:w-9"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Centered 420px form */}
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[420px]">
            <div className="flex flex-col items-center text-center">
              <Link to="/" className="inline-flex rounded-xl">
                <BrandLogo />
              </Link>
              <h1 className="font-display mt-6 text-2xl font-bold tracking-tight text-[var(--se-text)] sm:text-[28px]">
                Welcome to StayEase
              </h1>
              <p className="mt-2 text-sm text-[var(--se-text-muted)]">
                Sign in to manage bookings, view bills, or host stays.
              </p>
            </div>

            <div className="mt-6 space-y-3">
              {state?.signupSuccess && !error && (
                <Alert variant="success">
                  Account created successfully. Sign in with your new credentials.
                </Alert>
              )}

              {error && <Alert variant="error">{error}</Alert>}
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-sm font-medium text-[var(--se-text)]"
                >
                  Email
                  <span className="ml-0.5 text-[var(--se-brand)]" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={
                    fieldErrors.email ? 'login-email-error' : undefined
                  }
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }
                  }}
                  placeholder="you@example.com"
                  className={inputClass(Boolean(fieldErrors.email))}
                />
                {fieldErrors.email && (
                  <p
                    id="login-email-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-300"
                  >
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-sm font-medium text-[var(--se-text)]"
                >
                  Password
                  <span className="ml-0.5 text-[var(--se-brand)]" aria-hidden="true">
                    *
                  </span>
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby={
                      fieldErrors.password ? 'login-password-error' : undefined
                    }
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      if (fieldErrors.password) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          password: undefined,
                        }));
                      }
                    }}
                    placeholder="Enter your password"
                    className={`${inputClass(Boolean(fieldErrors.password))} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 flex min-w-[44px] items-center justify-center rounded-r-xl text-[var(--se-text-muted)] transition hover:text-[var(--se-text)]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p
                    id="login-password-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-300"
                  >
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={isSubmitting}
                className="mt-2 min-h-[46px] w-full"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Signing in...
                  </>
                ) : (
                  'Sign in'
                )}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-[var(--se-text-muted)]">
              Don&apos;t have an account?{' '}
              <Link
                to="/signup"
                className="font-semibold text-[var(--se-brand-text)] hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
