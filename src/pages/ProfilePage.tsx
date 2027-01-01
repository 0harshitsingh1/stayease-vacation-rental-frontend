import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Calendar,
  CalendarCheck2,
  LogOut,
  Mail,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  User,
} from 'lucide-react';
import { updateUserProfile } from '../services/users';
import { Alert } from '../components/common/Alert';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import {
  EditProfileModal,
  type ProfileFocusField,
} from '../components/profile/EditProfileModal';
import { LogoutConfirmModal } from '../components/profile/LogoutConfirmModal';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { isValidDateString } from '../utils/hotelSearch';
import { hasHotelManagerRole } from '../utils/jwt';
import { ApiRequestError } from '../types/api';
import type { ProfileGender } from '../types/auth';

function formatGenderLabel(value: string | null): string | null {
  const upper = (value ?? '').trim().toUpperCase();
  if (upper === 'MALE') return 'Male';
  if (upper === 'FEMALE') return 'Female';
  if (upper === 'OTHER') return 'Other';
  return null;
}

function formatDateOfBirth(value: string | null): string | null {
  if (!value) {
    return null;
  }
  if (isValidDateString(value)) {
    const [y, m, d] = value.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  return parsed.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function ProfilePage() {
  const { user, roles, refreshProfile, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const didAutoLoadRef = useRef(false);
  const saveInFlightRef = useRef(false);
  const logoutInFlightRef = useRef(false);

  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoadingFresh, setIsLoadingFresh] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [editFocusField, setEditFocusField] =
    useState<ProfileFocusField>('name');
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const loadFreshProfile = useCallback(async () => {
    setLoadError(null);
    setIsLoadingFresh(true);
    try {
      await refreshProfile();
    } catch (err) {
      const message =
        err instanceof ApiRequestError
          ? err.message
          : 'Could not load your latest profile details.';
      setLoadError(message);
    } finally {
      setIsLoadingFresh(false);
    }
  }, [refreshProfile]);

  useEffect(() => {
    if (didAutoLoadRef.current) return;
    didAutoLoadRef.current = true;
    void loadFreshProfile();
  }, [loadFreshProfile]);

  if (!user) {
    return null;
  }

  const isManager = hasHotelManagerRole(roles);
  const initial = (user.name || user.email).charAt(0).toUpperCase();
  const formattedGender = formatGenderLabel(user.gender);
  const formattedDob = formatDateOfBirth(user.dateOfBirth);

  const completedChecks = [
    Boolean(user.name?.trim()),
    Boolean(user.email?.trim()),
    Boolean(formattedGender),
    Boolean(formattedDob),
  ];
  const completedCount = completedChecks.filter(Boolean).length;
  const totalCount = completedChecks.length;
  const completionPercent = Math.round((completedCount / totalCount) * 100);
  const isProfileComplete = completedCount === totalCount;

  function openEditModal(focusField: ProfileFocusField = 'name') {
    setEditFocusField(focusField);
    setSaveError(null);
    setSuccessNotice(null);
    setEditOpen(true);
  }

  async function handleSaveProfile(payload: {
    name: string;
    dateOfBirth: string;
    gender: ProfileGender;
  }) {
    if (saveInFlightRef.current) return;
    saveInFlightRef.current = true;
    setIsSaving(true);
    setSaveError(null);
    setSuccessNotice(null);

    try {
      await updateUserProfile(payload);
      await refreshProfile();
      setEditOpen(false);
      setSuccessNotice('Your profile has been updated.');
      showToast('Profile saved.', 'success');
    } catch (err) {
      const message =
        err instanceof ApiRequestError
          ? err.message
          : 'Failed to update profile. Please try again.';
      setSaveError(message);
      showToast(message, 'error');
    } finally {
      saveInFlightRef.current = false;
      setIsSaving(false);
    }
  }

  async function handleConfirmLogout() {
    if (logoutInFlightRef.current) return;
    logoutInFlightRef.current = true;
    setLogoutError(null);
    setIsLoggingOut(true);

    try {
      await logout();
      setLogoutModalOpen(false);
      showToast('You have been logged out.', 'success');
      navigate('/');
    } catch (err) {
      const message =
        err instanceof ApiRequestError
          ? err.message
          : 'Failed to log out. Please try again.';
      setLogoutError(message);
      showToast(message, 'error');
    } finally {
      logoutInFlightRef.current = false;
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-72px)] bg-[var(--se-bg)]">
      <main className="se-container page-enter py-6 sm:py-10">
        <div className="mx-auto max-w-[900px] space-y-5 sm:space-y-6">
          {/* Header Card with soft coral-to-peach gradient + subtle glass surface */}
          <section
            aria-label="Profile overview"
            className="relative overflow-hidden rounded-2xl border border-[#f2d4cc] bg-gradient-to-br from-[#fff0f2] via-[#fff5ee] to-[#ffe4d6] p-5 shadow-[var(--se-shadow-soft)] sm:p-8 dark:border-[#4b2d3b] dark:from-[#331a26] dark:via-[#2a1d28] dark:to-[#1d2033]"
          >
            {/* Subtle glass sheen overlay */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-white/35 backdrop-blur-sm dark:bg-white/[0.03]"
            />

            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-4 sm:gap-5">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[var(--se-brand-cta)] text-2xl font-extrabold text-white shadow-md ring-4 ring-white/70 sm:h-20 sm:w-20 sm:text-3xl dark:ring-white/15">
                  {initial}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="font-display truncate text-2xl font-extrabold tracking-tight text-[var(--se-text)] sm:text-3xl">
                      {user.name || 'Guest'}
                    </h1>
                    {isManager && (
                      <Badge variant="brand">
                        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Hotel Manager
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1 truncate text-sm text-[var(--se-text-muted)] sm:text-base">
                    {user.email}
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={() => openEditModal('name')}
                className="min-h-[44px] w-full shrink-0 whitespace-nowrap sm:w-auto"
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Edit profile
              </Button>
            </div>
          </section>

          {/* Status banners (load error with Try again / save success) */}
          {loadError && (
            <Alert variant="error">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <span>{loadError}</span>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={isLoadingFresh}
                  onClick={() => void loadFreshProfile()}
                  className="min-h-[44px] w-full shrink-0 sm:w-auto md:min-h-[38px]"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${isLoadingFresh ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  Try again
                </Button>
              </div>
            </Alert>
          )}

          {successNotice && !loadError && (
            <Alert variant="success">{successNotice}</Alert>
          )}

          {/* Complete your profile progress bar (shown only until all fields are filled) */}
          {!isProfileComplete && (
            <Card padding="md" className="sm:px-6 sm:py-5">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-[var(--se-text)]">
                    Complete your profile
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--se-text-muted)]">
                    Add your missing details for faster booking checkout.
                  </p>
                </div>
                <span className="text-xs font-semibold text-[var(--se-brand-text)]">
                  {completedCount} of {totalCount} completed · {completionPercent}%
                </span>
              </div>
              <div
                className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--se-surface-soft)] ring-1 ring-[var(--se-border)]"
                role="progressbar"
                aria-valuenow={completionPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Profile completion"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#e8475f] to-[#f69b6b] transition-all duration-500 ease-out"
                  style={{ width: `${completionPercent}%` }}
                />
              </div>
            </Card>
          )}

          {/* Personal details card (2 compact columns on desktop, 1 on mobile) */}
          <Card padding="md" className="sm:p-6">
            <h2 className="font-display text-lg font-bold text-[var(--se-text)] sm:text-xl">
              Personal details
            </h2>

            <dl className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
              <div className="rounded-xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] px-4 py-3.5 transition-colors hover:border-[var(--se-brand)]/35">
                <dt className="flex items-center gap-1.5 text-xs font-semibold text-[var(--se-text-muted)]">
                  <User
                    className="h-3.5 w-3.5 text-[var(--se-brand)]"
                    aria-hidden="true"
                  />
                  Full name
                </dt>
                <dd className="mt-1.5 text-sm font-semibold text-[var(--se-text)] sm:text-[15px]">
                  {user.name?.trim() ? (
                    user.name
                  ) : (
                    <button
                      type="button"
                      onClick={() => openEditModal('name')}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--se-brand-text)] hover:underline"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Add name
                    </button>
                  )}
                </dd>
              </div>

              <div className="rounded-xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] px-4 py-3.5">
                <dt className="flex items-center gap-1.5 text-xs font-semibold text-[var(--se-text-muted)]">
                  <Mail
                    className="h-3.5 w-3.5 text-[var(--se-brand)]"
                    aria-hidden="true"
                  />
                  Email
                </dt>
                <dd className="mt-1.5 truncate text-sm font-semibold text-[var(--se-text)] sm:text-[15px]">
                  {user.email}
                </dd>
              </div>

              <div className="rounded-xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] px-4 py-3.5 transition-colors hover:border-[var(--se-brand)]/35">
                <dt className="flex items-center gap-1.5 text-xs font-semibold text-[var(--se-text-muted)]">
                  <User
                    className="h-3.5 w-3.5 text-[var(--se-brand)]"
                    aria-hidden="true"
                  />
                  Gender
                </dt>
                <dd className="mt-1.5 text-sm font-semibold text-[var(--se-text)] sm:text-[15px]">
                  {formattedGender ?? (
                    <button
                      type="button"
                      onClick={() => openEditModal('gender')}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--se-brand-text)] hover:underline"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Add gender
                    </button>
                  )}
                </dd>
              </div>

              <div className="rounded-xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] px-4 py-3.5 transition-colors hover:border-[var(--se-brand)]/35">
                <dt className="flex items-center gap-1.5 text-xs font-semibold text-[var(--se-text-muted)]">
                  <Calendar
                    className="h-3.5 w-3.5 text-[var(--se-brand)]"
                    aria-hidden="true"
                  />
                  Date of birth
                </dt>
                <dd className="mt-1.5 text-sm font-semibold text-[var(--se-text)] sm:text-[15px]">
                  {formattedDob ?? (
                    <button
                      type="button"
                      onClick={() => openEditModal('dateOfBirth')}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--se-brand-text)] hover:underline"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Add date of birth
                    </button>
                  )}
                </dd>
              </div>
            </dl>
          </Card>

          {/* Quick links card */}
          <Card padding="md" className="sm:p-6">
            <h2 className="font-display text-lg font-bold text-[var(--se-text)] sm:text-xl">
              Quick links
            </h2>

            <div
              className={`mt-4 grid grid-cols-1 gap-3 ${
                isManager ? 'sm:grid-cols-2' : ''
              }`}
            >
              <Link
                to="/my-bookings"
                className="group flex min-h-[60px] items-center justify-between gap-3 rounded-xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] px-4 py-3.5 transition hover:border-[var(--se-brand)]/45 hover:bg-[var(--se-surface)]"
              >
                <span className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--se-brand-soft)] text-[var(--se-brand-text)]">
                    <CalendarCheck2 className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-[var(--se-text)]">
                      My Bookings
                    </span>
                    <span className="block text-xs text-[var(--se-text-muted)]">
                      View stays, bills, and cancellations
                    </span>
                  </span>
                </span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[var(--se-text-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[var(--se-brand)]"
                  aria-hidden="true"
                />
              </Link>

              {isManager && (
                <Link
                  to="/manager"
                  className="group flex min-h-[60px] items-center justify-between gap-3 rounded-xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] px-4 py-3.5 transition hover:border-[var(--se-brand)]/45 hover:bg-[var(--se-surface)]"
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--se-brand-soft)] text-[var(--se-brand-text)]">
                      <Building2 className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-[var(--se-text)]">
                        Manager Dashboard
                      </span>
                      <span className="block text-xs text-[var(--se-text-muted)]">
                        Manage hotels, rooms, and reports
                      </span>
                    </span>
                  </span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-[var(--se-text-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[var(--se-brand)]"
                    aria-hidden="true"
                  />
                </Link>
              )}
            </div>
          </Card>

          {/* Quiet Log out section separated at the bottom */}
          <div className="flex justify-center pt-2 sm:justify-start">
            <button
              type="button"
              onClick={() => {
                setLogoutError(null);
                setLogoutModalOpen(true);
              }}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-transparent px-4 py-2.5 text-sm font-medium text-[var(--se-text-muted)] transition hover:border-red-200 hover:bg-red-50/70 hover:text-red-700 sm:w-auto dark:hover:border-red-900/60 dark:hover:bg-red-950/35 dark:hover:text-red-300"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Log out
            </button>
          </div>
        </div>
      </main>

      {editOpen && (
        <EditProfileModal
          user={user}
          initialFocusField={editFocusField}
          isSaving={isSaving}
          serverError={saveError}
          onClose={() => {
            if (!isSaving) {
              setEditOpen(false);
              setSaveError(null);
            }
          }}
          onSave={handleSaveProfile}
        />
      )}

      {logoutModalOpen && (
        <LogoutConfirmModal
          isLoggingOut={isLoggingOut}
          error={logoutError}
          onClose={() => {
            if (!isLoggingOut) {
              setLogoutModalOpen(false);
              setLogoutError(null);
            }
          }}
          onConfirm={() => void handleConfirmLogout()}
        />
      )}
    </div>
  );
}
