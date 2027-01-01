import { useRef, useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Eye,
  EyeOff,
  Loader2,
  Moon,
  Sun,
  UserRound,
} from 'lucide-react';
import { Alert } from '../components/common/Alert';
import { AuthMediaPanel } from '../components/auth/AuthMediaPanel';
import { BrandLogo } from '../components/common/BrandLogo';
import { Button } from '../components/common/Button';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { useToast } from '../hooks/useToast';
import { ApiRequestError } from '../types/api';
import type { UserRole } from '../types/auth';

const ROLE_OPTIONS: {
  value: UserRole;
  title: string;
  description: string;
  icon: typeof UserRound;
}[] = [
  {
    value: 'GUEST',
    title: 'Guest',
    description: 'Search and book stays',
    icon: UserRound,
  },
  {
    value: 'HOTEL_MANAGER',
    title: 'Hotel Manager',
    description: 'List and manage hotels',
    icon: Building2,
  },
];

interface SignupFieldErrors {
  name?: string;
  email?: string;
  password?: string;
}

export function SignupPage() {
  const { signup, isAuthenticated, isInitializing } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('GUEST');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<SignupFieldErrors>({});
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
    return <Navigate to="/profile" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitInFlightRef.current) return;
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const nextErrors: SignupFieldErrors = {};

    if (!trimmedName) {
      nextErrors.name = 'Enter your full name.';
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Create a password.';
    }

    if (nextErrors.name || nextErrors.email || nextErrors.password) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    submitInFlightRef.current = true;
    setIsSubmitting(true);
    try {
      await signup({
        name: trimmedName,
        email: trimmedEmail,
        password,
        roles: role,
      });
      showToast('Account created! Please sign in to continue.', 'success');
      navigate('/login', {
        replace: true,
        state: { signupSuccess: true, email: trimmedEmail },
      });
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError(err.message);
      } else {
        setError('Unable to create your account. Please try again.');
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
        <div className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-[420px]">
            <div className="flex flex-col items-center text-center">
              <Link to="/" className="inline-flex rounded-xl">
                <BrandLogo />
              </Link>
              <h1 className="font-display mt-6 text-2xl font-bold tracking-tight text-[var(--se-text)] sm:text-[28px]">
                Welcome to StayEase
              </h1>
              <p className="mt-2 text-sm text-[var(--se-text-muted)]">
                Create your account to book stays or manage properties.
              </p>
            </div>

            {error && (
              <div className="mt-6">
                <Alert variant="error">{error}</Alert>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="signup-name"
                  className="block text-sm font-medium text-[var(--se-text)]"
                >
                  Name
                  <span className="ml-0.5 text-[var(--se-brand)]" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  required
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={
                    fieldErrors.name ? 'signup-name-error' : undefined
                  }
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    if (fieldErrors.name) {
                      setFieldErrors((prev) => ({ ...prev, name: undefined }));
                    }
                  }}
                  placeholder="Aarav Sharma"
                  className={inputClass(Boolean(fieldErrors.name))}
                />
                {fieldErrors.name && (
                  <p
                    id="signup-name-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-300"
                  >
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-sm font-medium text-[var(--se-text)]"
                >
                  Email
                  <span className="ml-0.5 text-[var(--se-brand)]" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  required
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={
                    fieldErrors.email ? 'signup-email-error' : undefined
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
                    id="signup-email-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-300"
                  >
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="signup-password"
                  className="block text-sm font-medium text-[var(--se-text)]"
                >
                  Password
                  <span className="ml-0.5 text-[var(--se-brand)]" aria-hidden="true">
                    *
                  </span>
                </label>
                <div className="relative">
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby={
                      fieldErrors.password ? 'signup-password-error' : undefined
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
                    placeholder="Create a password"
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
                    id="signup-password-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-300"
                  >
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <fieldset>
                <legend className="block text-sm font-medium text-[var(--se-text)]">
                  Account type
                </legend>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  {ROLE_OPTIONS.map(({ value, title, description, icon: Icon }) => {
                    const selected = role === value;
                    return (
                      <label
                        key={value}
                        className={`btn-press cursor-pointer rounded-xl border p-3 focus-within:ring-2 focus-within:ring-[var(--se-brand)] focus-within:ring-offset-2 focus-within:ring-offset-[var(--se-bg)] ${
                          selected
                            ? 'border-[var(--se-brand)] bg-[var(--se-brand-soft)] ring-1 ring-[var(--se-brand)]'
                            : 'border-[var(--se-border)] bg-[var(--se-surface-soft)] hover:border-[var(--se-brand)]/50 dark:bg-[#161f33]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="role"
                          value={value}
                          checked={selected}
                          onChange={() => setRole(value)}
                          className="sr-only"
                        />
                        <Icon
                          className={`h-4.5 w-4.5 ${
                            selected
                              ? 'text-[var(--se-brand-text)]'
                              : 'text-[var(--se-text-muted)]'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="mt-2 block text-sm font-semibold text-[var(--se-text)]">
                          {title}
                        </span>
                        <span className="mt-0.5 block text-xs text-[var(--se-text-muted)]">
                          {description}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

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
                    Creating account...
                  </>
                ) : (
                  'Create account'
                )}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-[var(--se-text-muted)]">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-[var(--se-brand-text)] hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
