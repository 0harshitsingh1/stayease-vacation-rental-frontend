import { useEffect, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Loader2, X } from 'lucide-react';
import { useDialogFocus } from '../../hooks/useDialogFocus';
import { getTodayDateString, isValidDateString } from '../../utils/hotelSearch';
import type { ProfileGender, UserProfile } from '../../types/auth';
import { Alert } from '../common/Alert';
import { Button } from '../common/Button';
import { Input } from '../common/Input';

export type ProfileFocusField = 'name' | 'gender' | 'dateOfBirth';

const GENDER_OPTIONS: { value: ProfileGender; label: string }[] = [
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
  { value: 'OTHER', label: 'Other' },
];

function normalizeProfileGender(
  value: string | null | undefined,
): ProfileGender | '' {
  const upper = (value ?? '').trim().toUpperCase();
  if (upper === 'MALE' || upper === 'FEMALE' || upper === 'OTHER') {
    return upper;
  }
  return '';
}

interface ProfileFieldErrors {
  name?: string;
  dateOfBirth?: string;
  gender?: string;
}

interface EditProfileModalProps {
  user: UserProfile;
  initialFocusField?: ProfileFocusField;
  isSaving: boolean;
  serverError: string | null;
  onClose: () => void;
  onSave: (payload: {
    name: string;
    dateOfBirth: string;
    gender: ProfileGender;
  }) => Promise<void>;
}

export function EditProfileModal({
  user,
  initialFocusField = 'name',
  isSaving,
  serverError,
  onClose,
  onSave,
}: EditProfileModalProps) {
  const dialogRef = useDialogFocus<HTMLDivElement>(true, onClose, !isSaving);
  const prefersReducedMotion = useReducedMotion();
  const today = getTodayDateString();

  const nameRef = useRef<HTMLInputElement | null>(null);
  const dobRef = useRef<HTMLInputElement | null>(null);
  const genderRef = useRef<HTMLSelectElement | null>(null);

  const [name, setName] = useState(user.name ?? '');
  const [dateOfBirth, setDateOfBirth] = useState(user.dateOfBirth ?? '');
  const [gender, setGender] = useState<ProfileGender | ''>(() =>
    normalizeProfileGender(user.gender),
  );
  const [fieldErrors, setFieldErrors] = useState<ProfileFieldErrors>({});

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (initialFocusField === 'gender') {
        genderRef.current?.focus();
      } else if (initialFocusField === 'dateOfBirth') {
        dobRef.current?.focus();
      } else {
        nameRef.current?.focus();
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [initialFocusField]);

  function validate(): ProfileFieldErrors {
    const next: ProfileFieldErrors = {};
    if (!name.trim()) {
      next.name = 'Name cannot be empty.';
    }
    const trimmedDob = dateOfBirth.trim();
    if (!trimmedDob || !isValidDateString(trimmedDob)) {
      next.dateOfBirth = 'Select a valid date of birth.';
    } else if (trimmedDob > today) {
      next.dateOfBirth = 'Date of birth cannot be in the future.';
    }
    if (gender !== 'MALE' && gender !== 'FEMALE' && gender !== 'OTHER') {
      next.gender = 'Please select your gender.';
    }
    return next;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;

    const validation = validate();
    setFieldErrors(validation);
    if (Object.keys(validation).length > 0) {
      return;
    }

    void onSave({
      name: name.trim(),
      dateOfBirth: dateOfBirth.trim(),
      gender: gender as ProfileGender,
    });
  }

  return createPortal(
    <motion.div
      data-lenis-prevent
      initial={prefersReducedMotion ? undefined : { opacity: 0 }}
      animate={prefersReducedMotion ? undefined : { opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-profile-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget && !isSaving) {
          onClose();
        }
      }}
    >
      <motion.div
        ref={dialogRef}
        tabIndex={-1}
        initial={
          prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 10 }
        }
        animate={
          prefersReducedMotion ? undefined : { opacity: 1, scale: 1, y: 0 }
        }
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--se-border)] bg-[var(--se-surface)] p-5 shadow-2xl focus:outline-none sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="edit-profile-modal-title"
              className="font-display text-xl font-bold text-[var(--se-text)]"
            >
              Edit profile
            </h2>
            <p className="mt-1 text-sm text-[var(--se-text-muted)]">
              Update your personal details. Email cannot be changed.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close edit profile dialog"
            className="btn-press rounded-full p-2 text-[var(--se-text-muted)] transition hover:bg-[var(--se-surface-soft)] hover:text-[var(--se-text)] disabled:opacity-50"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {serverError && (
          <div className="mt-4">
            <Alert variant="error">{serverError}</Alert>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <Input
            ref={nameRef}
            id="profile-edit-name"
            label="Full name"
            value={name}
            disabled={isSaving}
            error={fieldErrors.name}
            onChange={(event) => {
              setName(event.target.value);
              if (fieldErrors.name) {
                setFieldErrors((prev) => ({ ...prev, name: undefined }));
              }
            }}
            placeholder="Your full name"
          />

          <Input
            id="profile-edit-email"
            label="Email address"
            value={user.email}
            disabled
            readOnly
            helperText="Read-only"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="profile-edit-gender"
                className="block text-xs font-semibold text-[var(--se-text)]"
              >
                Gender
              </label>
              <select
                ref={genderRef}
                id="profile-edit-gender"
                value={gender}
                disabled={isSaving}
                aria-invalid={Boolean(fieldErrors.gender)}
                aria-describedby={
                  fieldErrors.gender ? 'profile-edit-gender-error' : undefined
                }
                onChange={(event) => {
                  setGender(event.target.value as ProfileGender | '');
                  if (fieldErrors.gender) {
                    setFieldErrors((prev) => ({ ...prev, gender: undefined }));
                  }
                }}
                className={`mt-1.5 block min-h-[44px] w-full rounded-xl border bg-[var(--se-surface)] px-4 py-2.5 text-base text-[var(--se-text)] transition focus:outline-none focus:ring-2 disabled:opacity-60 md:text-sm ${
                  fieldErrors.gender
                    ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
                    : 'border-[var(--se-border)] focus:border-[var(--se-brand)] focus:ring-[var(--se-brand)]/20'
                }`}
              >
                <option value="">Select gender</option>
                {GENDER_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {fieldErrors.gender && (
                <p
                  id="profile-edit-gender-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                >
                  {fieldErrors.gender}
                </p>
              )}
            </div>

            <Input
              ref={dobRef}
              id="profile-edit-dob"
              label="Date of birth"
              type="date"
              max={today}
              value={dateOfBirth}
              disabled={isSaving}
              error={fieldErrors.dateOfBirth}
              onChange={(event) => {
                setDateOfBirth(event.target.value);
                if (fieldErrors.dateOfBirth) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    dateOfBirth: undefined,
                  }));
                }
              }}
            />
          </div>

          <div className="flex flex-col-reverse gap-2.5 border-t border-[var(--se-border)] pt-5 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={isSaving}
              className="min-h-[44px] w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={isSaving}
              className="min-h-[44px] w-full sm:w-auto"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Saving...
                </>
              ) : (
                'Save changes'
              )}
            </Button>
          </div>
        </form>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
