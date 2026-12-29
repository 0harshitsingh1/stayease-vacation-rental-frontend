import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  CalendarCheck2,
  Hash,
  LogOut,
  Mail,
  RefreshCw,
  Shield,
  User,
} from 'lucide-react';
import { Alert } from '../components/Alert';
import { Button } from '../components/Button';
import { useAuth } from '../context/useAuth';
import { useToast } from '../context/useToast';
import { formatRoleLabel } from '../lib/jwt';
import { ApiRequestError } from '../types/api';

function formatDateOfBirth(value: string | null): string {
  if (!value) {
    return 'Not provided';
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  return parsed.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function ProfilePage() {
  const { user, roles, refreshProfile, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshedNotice, setRefreshedNotice] = useState(false);

  if (!user) {
    return null;
  }

  const initial = (user.name || user.email).charAt(0).toUpperCase();
  const roleLabels = roles.map(formatRoleLabel);

  async function handleRefresh() {
    setError(null);
    setRefreshedNotice(false);
    setIsRefreshing(true);
    try {
      await refreshProfile();
      setRefreshedNotice(true);
      showToast('Profile refreshed.', 'success');
    } catch (err) {
      const message =
        err instanceof ApiRequestError
          ? err.message
          : 'Failed to refresh your profile.';
      setError(message);
      showToast(message, 'error');
    } finally {
      setIsRefreshing(false);
    }
  }

  function handleLogout() {
    logout();
    showToast('Signed out by clearing your in-memory session token.', 'info');
    navigate('/login', { state: { loggedOut: true } });
  }

  const fields = [
    { label: 'User ID', value: String(user.id), icon: Hash },
    { label: 'Full name', value: user.name || 'Not provided', icon: User },
    { label: 'Email address', value: user.email, icon: Mail },
    { label: 'Gender', value: user.gender || 'Not provided', icon: User },
    {
      label: 'Date of birth',
      value: formatDateOfBirth(user.dateOfBirth),
      icon: Calendar,
    },
  ];

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--se-brand)]">
          Account
        </p>
        <h1 className="font-display mt-1 text-3xl font-semibold text-[var(--se-text)] sm:text-4xl">
          Your Profile
        </h1>
      </div>

      <div className="rounded-[2rem] border border-[var(--se-border)] bg-[var(--se-surface)] p-6 se-shadow-soft sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[var(--se-brand)] text-2xl font-bold text-white shadow-sm">
              {initial}
            </div>
            <div>
              <h2 className="font-display text-2xl font-semibold text-[var(--se-text)]">
                {user.name}
              </h2>
              <p className="text-sm text-[var(--se-text-muted)]">{user.email}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {roleLabels.length > 0 ? (
                  roleLabels.map((label) => (
                    <span
                      key={label}
                      className="inline-flex items-center gap-1 rounded-full bg-[var(--se-brand-soft)] px-3 py-0.5 text-xs font-semibold text-[var(--se-brand)]"
                    >
                      <Shield className="h-3 w-3" />
                      {label}
                    </span>
                  ))
                ) : (
                  <span className="inline-flex items-center rounded-full bg-[var(--se-surface-soft)] px-3 py-0.5 text-xs font-medium text-[var(--se-text-muted)]">
                    Role unavailable
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/my-bookings"
              className="btn-press inline-flex items-center gap-1.5 rounded-full bg-[var(--se-brand)] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[var(--se-brand-hover)]"
            >
              <CalendarCheck2 className="h-4 w-4" />
              My Bookings
            </Link>
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={handleRefresh}
              disabled={isRefreshing}
            >
              <RefreshCw
                className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`}
              />
              Refresh
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" />
              Log out
            </Button>
          </div>
        </div>

        {(error || refreshedNotice) && (
          <div className="mt-6">
            {error && <Alert variant="error">{error}</Alert>}
            {refreshedNotice && !error && (
              <Alert variant="success">Profile reloaded from the server.</Alert>
            )}
          </div>
        )}

        <div className="mt-8 border-t border-[var(--se-border)] pt-6">
          <h3 className="font-display text-xl font-semibold text-[var(--se-text)]">
            Account details
          </h3>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            {fields.map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="rounded-2xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] p-4"
              >
                <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--se-text-muted)]">
                  <Icon className="h-3.5 w-3.5 text-[var(--se-brand)]" />
                  {label}
                </dt>
                <dd className="mt-1.5 text-sm font-semibold text-[var(--se-text)]">
                  {value}
                </dd>
              </div>
            ))}

            <div className="rounded-2xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] p-4">
              <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--se-text-muted)]">
                <Shield className="h-3.5 w-3.5 text-[var(--se-brand)]" />
                Role (from JWT)
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-[var(--se-text)]">
                {roles.length > 0 ? roles.join(', ') : 'Not present in token'}
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-6">
          <Alert variant="info">
            Roles are read from the in-memory JWT <code>roles</code> claim
            because <code>GET /users/profile</code> does not include role data.
            Logging out only clears the in-memory access token; because the
            backend has no logout endpoint, the HttpOnly{' '}
            <code>refreshToken</code> cookie stays active until it expires.
          </Alert>
        </div>
      </div>
    </main>
  );
}
