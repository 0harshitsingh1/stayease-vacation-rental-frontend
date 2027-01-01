import { useState, type FormEvent } from 'react';
import { Loader2, X } from 'lucide-react';
import { useDialogFocus } from '../../hooks/useDialogFocus';
import { KNOWN_CITIES, normalizeCityName } from '../../utils/citySearch';
import type { Hotel, HotelMutationPayload } from '../../types/hotel';
import { Alert } from '../common/Alert';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { MultiValueListInput } from '../common/MultiValueListInput';

interface HotelFormModalProps {
  mode: 'create' | 'edit';
  initialHotel?: Hotel;
  isSubmitting: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (payload: HotelMutationPayload) => void;
}

interface HotelFieldErrors {
  name?: string;
  city?: string;
  email?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function HotelFormModal({
  mode,
  initialHotel,
  isSubmitting,
  error,
  onClose,
  onSubmit,
}: HotelFormModalProps) {
  const dialogRef = useDialogFocus<HTMLDivElement>(true, onClose, !isSubmitting);

  const [name, setName] = useState(initialHotel?.name ?? '');
  const [city, setCity] = useState(initialHotel?.city ?? '');
  const [address, setAddress] = useState(
    initialHotel?.contactInfo?.address ?? '',
  );
  const [phoneNumber, setPhoneNumber] = useState(
    initialHotel?.contactInfo?.phoneNumber ?? '',
  );
  const [email, setEmail] = useState(initialHotel?.contactInfo?.email ?? '');
  const [location, setLocation] = useState(
    initialHotel?.contactInfo?.location ?? '',
  );
  const [photos, setPhotos] = useState<string[]>(
    () =>
      (initialHotel?.photos ?? [])
        .map((p) => p?.trim())
        .filter((p): p is string => Boolean(p)),
  );
  const [amenities, setAmenities] = useState<string[]>(
    () =>
      (initialHotel?.amenities ?? [])
        .map((a) => a?.trim())
        .filter((a): a is string => Boolean(a)),
  );
  const [fieldErrors, setFieldErrors] = useState<HotelFieldErrors>({});

  function validate(): boolean {
    const next: HotelFieldErrors = {};
    if (!name.trim()) next.name = 'Hotel name is required.';
    if (!city.trim()) next.city = 'City is required.';
    if (email.trim() && !EMAIL_PATTERN.test(email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validate()) {
      return;
    }

    // PUT replaces fields on the backend, so send the complete object including
    // unchanged values and the existing `active` flag (new hotels start active).
    onSubmit({
      name: name.trim(),
      city: city.trim(),
      photos,
      amenities,
      contactInfo: {
        address: address.trim(),
        phoneNumber: phoneNumber.trim(),
        email: email.trim(),
        location: location.trim(),
      },
      active: mode === 'edit' ? (initialHotel?.active ?? true) : true,
    });
  }

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hotel-form-modal-title"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="toast-enter my-auto max-h-[calc(100dvh-2rem)] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--se-border)] bg-[var(--se-surface)] p-5 shadow-2xl focus:outline-none sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="hotel-form-modal-title"
              className="font-display text-2xl font-bold text-[var(--se-text)]"
            >
              {mode === 'create' ? 'Add new hotel' : `Edit ${initialHotel?.name}`}
            </h2>
            <p className="mt-1 text-sm text-[var(--se-text-muted)]">
              {mode === 'create'
                ? 'New hotels are created active and ready for rooms.'
                : 'Changes replace the full hotel record, preserving its current status.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="btn-press rounded-full p-1.5 text-[var(--se-text-muted)] hover:bg-[var(--se-surface-soft)] hover:text-[var(--se-text)] disabled:opacity-50"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {error && (
          <div className="mt-4">
            <Alert variant="error">{error}</Alert>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="hotel-form-name"
              label="Hotel name"
              value={name}
              disabled={isSubmitting}
              error={fieldErrors.name}
              onChange={(event) => {
                setName(event.target.value);
                if (fieldErrors.name) {
                  setFieldErrors((prev) => ({ ...prev, name: undefined }));
                }
              }}
              placeholder="e.g. Coastal Breeze Resort"
            />
            <Input
              id="hotel-form-city"
              label="City"
              list="hotel-form-city-suggestions"
              value={city}
              disabled={isSubmitting}
              error={fieldErrors.city}
              onChange={(event) => {
                setCity(event.target.value);
                if (fieldErrors.city) {
                  setFieldErrors((prev) => ({ ...prev, city: undefined }));
                }
              }}
              onBlur={() => {
                if (city.trim()) {
                  setCity(normalizeCityName(city));
                }
              }}
              placeholder="e.g. Goa"
            />
            <datalist id="hotel-form-city-suggestions">
              {KNOWN_CITIES.map((entry) => (
                <option key={entry.city} value={entry.city} />
              ))}
            </datalist>
          </div>

          <fieldset className="space-y-4 rounded-2xl border border-[var(--se-border)] bg-[var(--se-surface-soft)]/50 p-4">
            <legend className="px-2 text-xs font-bold uppercase tracking-wider text-[var(--se-text-muted)]">
              Contact info
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="hotel-form-address"
                label="Address"
                value={address}
                disabled={isSubmitting}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="Street address"
              />
              <Input
                id="hotel-form-phone"
                label="Phone number"
                value={phoneNumber}
                disabled={isSubmitting}
                onChange={(event) => setPhoneNumber(event.target.value)}
                placeholder="+91-9876543210"
              />
              <Input
                id="hotel-form-email"
                label="Email"
                type="email"
                value={email}
                disabled={isSubmitting}
                error={fieldErrors.email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                placeholder="contact@hotel.com"
              />
              <Input
                id="hotel-form-location"
                label="Location / coordinates"
                value={location}
                disabled={isSubmitting}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="e.g. 15.2993, 74.1240"
              />
            </div>
          </fieldset>

          <MultiValueListInput
            id="hotel-form-photos"
            label="Photo URLs"
            mode="urls"
            values={photos}
            onChange={setPhotos}
            disabled={isSubmitting}
            placeholder="https://example.com/hotel-photo.jpg"
            helperText="Paste an http:// or https:// image URL and click Add (or press Enter)."
          />

          <MultiValueListInput
            id="hotel-form-amenities"
            label="Amenities"
            mode="amenities"
            values={amenities}
            onChange={setAmenities}
            disabled={isSubmitting}
            placeholder="e.g. WiFi, Pool, Parking"
            helperText="Add one amenity at a time (press Enter or click Add)."
          />

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[var(--se-border)] pt-5">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  {mode === 'create' ? 'Creating...' : 'Saving...'}
                </>
              ) : mode === 'create' ? (
                'Create hotel'
              ) : (
                'Save changes'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
