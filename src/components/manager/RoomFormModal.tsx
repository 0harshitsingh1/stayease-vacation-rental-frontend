import { useState, type FormEvent } from 'react';
import { Loader2, X } from 'lucide-react';
import { useDialogFocus } from '../../hooks/useDialogFocus';
import type { Room, RoomMutationPayload } from '../../types/hotel';
import { Alert } from '../common/Alert';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { MultiValueListInput } from '../common/MultiValueListInput';

interface RoomFormModalProps {
  mode: 'create' | 'edit';
  initialRoom?: Room;
  isSubmitting: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (payload: RoomMutationPayload) => void;
}

interface RoomFieldErrors {
  type?: string;
  basePrice?: string;
  totalCount?: string;
  capacity?: string;
}

export function RoomFormModal({
  mode,
  initialRoom,
  isSubmitting,
  error,
  onClose,
  onSubmit,
}: RoomFormModalProps) {
  const dialogRef = useDialogFocus<HTMLDivElement>(true, onClose, !isSubmitting);

  const [type, setType] = useState(initialRoom?.type ?? '');
  const [basePrice, setBasePrice] = useState(
    initialRoom ? String(initialRoom.basePrice) : '',
  );
  const [totalCount, setTotalCount] = useState(
    initialRoom ? String(initialRoom.totalCount) : '1',
  );
  const [capacity, setCapacity] = useState(
    initialRoom ? String(initialRoom.capacity) : '2',
  );
  const [photos, setPhotos] = useState<string[]>(
    () =>
      (initialRoom?.photos ?? [])
        .map((p) => p?.trim())
        .filter((p): p is string => Boolean(p)),
  );
  const [amenities, setAmenities] = useState<string[]>(
    () =>
      (initialRoom?.amenities ?? [])
        .map((a) => a?.trim())
        .filter((a): a is string => Boolean(a)),
  );
  const [fieldErrors, setFieldErrors] = useState<RoomFieldErrors>({});

  function validate(): RoomMutationPayload | null {
    const next: RoomFieldErrors = {};
    const parsedPrice = Number(basePrice);
    const parsedTotalCount = Number(totalCount);
    const parsedCapacity = Number(capacity);

    if (!type.trim()) {
      next.type = 'Room type is required.';
    }
    if (!basePrice.trim() || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      next.basePrice = 'Enter a base price greater than 0.';
    }
    if (
      !totalCount.trim() ||
      !Number.isInteger(parsedTotalCount) ||
      parsedTotalCount < 1
    ) {
      next.totalCount = 'Total count must be a whole number (min 1).';
    }
    if (
      !capacity.trim() ||
      !Number.isInteger(parsedCapacity) ||
      parsedCapacity < 1
    ) {
      next.capacity = 'Capacity must be a whole number (min 1).';
    }

    setFieldErrors(next);
    if (Object.keys(next).length > 0) {
      return null;
    }

    return {
      type: type.trim(),
      basePrice: parsedPrice,
      photos,
      amenities,
      totalCount: parsedTotalCount,
      capacity: parsedCapacity,
    };
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = validate();
    if (!payload) {
      return;
    }
    onSubmit(payload);
  }

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="room-form-modal-title"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="toast-enter my-auto max-h-[calc(100dvh-2rem)] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--se-border)] bg-[var(--se-surface)] p-5 shadow-2xl focus:outline-none sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="room-form-modal-title"
              className="font-display text-2xl font-bold text-[var(--se-text)]"
            >
              {mode === 'create' ? 'Add new room' : `Edit ${initialRoom?.type}`}
            </h2>
            <p className="mt-1 text-sm text-[var(--se-text-muted)]">
              {mode === 'create'
                ? 'New rooms receive availability automatically.'
                : 'Submitting replaces the full room record with the values below.'}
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

        {mode === 'edit' && (
          <div className="mt-4">
            <Alert variant="info">
              Price or room count changes may not update existing availability.
            </Alert>
          </div>
        )}

        {error && (
          <div className="mt-4">
            <Alert variant="error">{error}</Alert>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          <Input
            id="room-form-type"
            label="Room type"
            value={type}
            disabled={isSubmitting}
            error={fieldErrors.type}
            onChange={(event) => {
              setType(event.target.value);
              if (fieldErrors.type) {
                setFieldErrors((prev) => ({ ...prev, type: undefined }));
              }
            }}
            placeholder="e.g. Deluxe King Suite"
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              id="room-form-price"
              label="Base price (INR)"
              type="number"
              min={1}
              step="any"
              value={basePrice}
              disabled={isSubmitting}
              error={fieldErrors.basePrice}
              onChange={(event) => {
                setBasePrice(event.target.value);
                if (fieldErrors.basePrice) {
                  setFieldErrors((prev) => ({ ...prev, basePrice: undefined }));
                }
              }}
              placeholder="4500"
              className="tabular-nums"
            />
            <Input
              id="room-form-total-count"
              label="Total rooms"
              type="number"
              min={1}
              step={1}
              value={totalCount}
              disabled={isSubmitting}
              error={fieldErrors.totalCount}
              onChange={(event) => {
                setTotalCount(event.target.value);
                if (fieldErrors.totalCount) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    totalCount: undefined,
                  }));
                }
              }}
              placeholder="5"
              className="tabular-nums"
            />
            <Input
              id="room-form-capacity"
              label="Capacity (guests)"
              type="number"
              min={1}
              step={1}
              value={capacity}
              disabled={isSubmitting}
              error={fieldErrors.capacity}
              onChange={(event) => {
                setCapacity(event.target.value);
                if (fieldErrors.capacity) {
                  setFieldErrors((prev) => ({ ...prev, capacity: undefined }));
                }
              }}
              placeholder="2"
              className="tabular-nums"
            />
          </div>

          <MultiValueListInput
            id="room-form-photos"
            label="Photo URLs"
            mode="urls"
            values={photos}
            onChange={setPhotos}
            disabled={isSubmitting}
            placeholder="https://example.com/room-photo.jpg"
            helperText="Paste an http:// or https:// image URL and click Add (or press Enter)."
          />

          <MultiValueListInput
            id="room-form-amenities"
            label="Amenities"
            mode="amenities"
            values={amenities}
            onChange={setAmenities}
            disabled={isSubmitting}
            placeholder="e.g. AC, Breakfast, Balcony"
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
                'Create room'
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
