import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Building2, Eye, EyeOff, Loader2, UserRound } from 'lucide-react';
import { Alert } from '../components/Alert';
import { Button } from '../components/Button';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { useAuth } from '../context/useAuth';
import { useToast } from '../context/useToast';
import { FALLBACK_HOTEL_PHOTOS } from '../lib/stockPhotos';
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
    description: 'Browse and book stays',
    icon: UserRound,
  },
  {
    value: 'HOTEL_MANAGER',
    title: 'Hotel Manager',
    description: 'Manage property accounts',
    icon: Building2,
  },
];

export function SignupPage() {
  const { signup, isAuthenticated, isInitializing } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('GUEST');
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
    return <Navigate to="/profile" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || !trimmedEmail || !password) {
      setError('Please fill in your name, email, and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await signup({
        name: trimmedName,
        email: trimmedEmail,
        password,
        roles: role,
      });
      showToast('Account created! Please log in to continue.', 'success');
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
      setIsSubmitting(false);
    }
  }

  const editorialPhoto = FALLBACK_HOTEL_PHOTOS[1];

  return (
    <main className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-5xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full overflow-hidden rounded-[2rem] border border-[var(--se-border)] bg-[var(--se-surface)] se-shadow-soft lg:grid-cols-[1.05fr_1fr]">
        {/* Editorial Photo Panel */}
        <div className="relative hidden min-h-[580px] overflow-hidden bg-[#231B1B] lg:block">
          <ImageWithFallback
            src={editorialPhoto.url}
            alt={editorialPhoto.alt}
            className="h-full w-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1a1313]/90 via-[#1a1313]/35 to-transparent" />
          <div className="absolute bottom-10 left-10 right-10 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#ff99a8]">
              Join StayEase
            </p>
            <h2 className="font-display mt-2 text-3xl font-semibold leading-snug">
              Thoughtful stays, built around how you travel.
            </h2>
            <p className="mt-3 text-sm leading-6 text-white/80">
              Create your account to hold rooms, complete secure Stripe
              checkout, and track every reservation.
            </p>
          </div>
        </div>

        {/* Form Panel */}
        <div className="flex flex-col justify-center p-7 sm:p-10">
          <div>
            <h1 className="font-display text-3xl font-semibold text-[var(--se-text)]">
              Create your account
            </h1>
            <p className="mt-1.5 text-sm text-[var(--se-text-muted)]">
              Join StayEase as a guest or a hotel manager.
            </p>
          </div>

          {error && (
            <div className="mt-5">
              <Alert variant="error">{error}</Alert>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label
                htmlFor="signup-name"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--se-text-muted)]"
              >
                Full name
              </label>
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Aarav Sharma"
                className="mt-1.5 block w-full rounded-xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] px-4 py-2.5 text-sm text-[var(--se-text)] placeholder:text-[var(--se-text-muted)]/60 transition focus:border-[var(--se-brand)] focus:bg-[var(--se-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--se-brand)]/20"
              />
            </div>

            <div>
              <label
                htmlFor="signup-email"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--se-text-muted)]"
              >
                Email
              </label>
              <input
                id="signup-email"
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
                htmlFor="signup-password"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--se-text-muted)]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Create a password"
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

            <fieldset>
              <legend className="block text-xs font-semibold uppercase tracking-wider text-[var(--se-text-muted)]">
                Account role
              </legend>
              <div className="mt-2 grid grid-cols-2 gap-3">
                {ROLE_OPTIONS.map(({ value, title, description, icon: Icon }) => {
                  const selected = role === value;
                  return (
                    <label
                      key={value}
                      className={`btn-press cursor-pointer rounded-2xl border p-3.5 ${
                        selected
                          ? 'border-[var(--se-brand)] bg-[var(--se-brand-soft)] ring-1 ring-[var(--se-brand)]'
                          : 'border-[var(--se-border)] bg-[var(--se-surface-soft)] hover:border-[var(--se-brand)]/50'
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
                        className={`h-5 w-5 ${
                          selected
                            ? 'text-[var(--se-brand)]'
                            : 'text-[var(--se-text-muted)]'
                        }`}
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
              className="mt-2 w-full"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                'Sign up'
              )}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[var(--se-text-muted)]">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-[var(--se-brand)] hover:underline"
            >
              Log in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
