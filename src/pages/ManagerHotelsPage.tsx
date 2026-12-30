import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  createManagerHotel,
  deleteManagerHotel,
  getManagerHotels,
  updateManagerHotel,
} from '../api/adminHotels';
import { Alert } from '../components/Alert';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';
import { HotelFormModal } from '../components/HotelFormModal';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { Skeleton } from '../components/Skeleton';
import { useToast } from '../context/useToast';
import { getAmenityIcon } from '../lib/amenityIcons';
import { getHotelSampleKey } from '../lib/sampleImages';
import { ApiRequestError } from '../types/api';
import type { Hotel, HotelMutationPayload } from '../types/hotel';

function ManagerHotelCardSkeleton() {
  return (
    <Card padding="none" className="overflow-hidden">
      <Skeleton className="aspect-[16/10] w-full rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-4 w-1/3" />
        <div className="flex gap-1.5 pt-1">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
        <div className="flex gap-2 border-t border-[var(--se-border)] pt-4">
          <Skeleton className="h-9 flex-1 rounded-xl" />
          <Skeleton className="h-9 w-9 rounded-xl" />
          <Skeleton className="h-9 w-9 rounded-xl" />
        </div>
      </div>
    </Card>
  );
}

export function ManagerHotelsPage() {
  const { showToast } = useToast();
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [formMode, setFormMode] = useState<'create' | 'edit' | null>(null);
  const [editingHotel, setEditingHotel] = useState<Hotel | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const saveInFlightRef = useRef(false);

  const [hotelToDelete, setHotelToDelete] = useState<Hotel | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const deleteInFlightRef = useRef(false);

  const loadHotels = useCallback(async (signal?: { cancelled: boolean }) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getManagerHotels();
      if (!signal?.cancelled) {
        setHotels(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      if (!signal?.cancelled) {
        setError(
          err instanceof ApiRequestError
            ? err.message
            : 'Failed to load your hotels. Please try again.',
        );
      }
    } finally {
      if (!signal?.cancelled) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const signal = { cancelled: false };
    void loadHotels(signal);
    return () => {
      signal.cancelled = true;
    };
  }, [loadHotels]);

  function openCreateModal() {
    setEditingHotel(null);
    setFormError(null);
    setFormMode('create');
  }

  function openEditModal(hotel: Hotel) {
    setEditingHotel(hotel);
    setFormError(null);
    setFormMode('edit');
  }

  function closeFormModal() {
    if (isSaving) return;
    setFormMode(null);
    setEditingHotel(null);
    setFormError(null);
  }

  async function handleFormSubmit(payload: HotelMutationPayload) {
    if (saveInFlightRef.current) return;
    saveInFlightRef.current = true;
    setIsSaving(true);
    setFormError(null);

    try {
      if (formMode === 'edit' && editingHotel) {
        const updated = await updateManagerHotel(editingHotel.id, payload);
        setHotels((prev) =>
          prev.map((item) => (item.id === editingHotel.id ? updated : item)),
        );
        showToast(`Updated "${updated.name}".`, 'success');
      } else {
        const created = await createManagerHotel(payload);
        setHotels((prev) => [created, ...prev]);
        showToast(`Created "${created.name}".`, 'success');
      }
      setFormMode(null);
      setEditingHotel(null);
    } catch (err) {
      const message =
        err instanceof ApiRequestError
          ? err.message
          : 'Unable to save hotel. Please try again.';
      setFormError(message);
      showToast(message, 'error');
    } finally {
      saveInFlightRef.current = false;
      setIsSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!hotelToDelete || deleteInFlightRef.current) return;
    const target = hotelToDelete;
    deleteInFlightRef.current = true;
    setIsDeleting(true);
    setDeleteError(null);

    try {
      await deleteManagerHotel(target.id);
      setHotels((prev) => prev.filter((item) => item.id !== target.id));
      setHotelToDelete(null);
      showToast(`Deleted "${target.name}".`, 'success');
    } catch (err) {
      const message =
        err instanceof ApiRequestError
          ? err.message
          : 'Unable to delete hotel. Please try again.';
      setDeleteError(message);
      showToast(message, 'error');
    } finally {
      deleteInFlightRef.current = false;
      setIsDeleting(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-72px)] bg-[var(--se-bg)]">
      <main className="se-container page-enter py-8 sm:py-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge variant="brand">Hotel Manager</Badge>
            <h1 className="font-display mt-3 text-3xl font-extrabold text-[var(--se-text)] sm:text-4xl">
              Your properties
            </h1>
            <p className="mt-1.5 text-sm text-[var(--se-text-muted)]">
              Create, update, and manage rooms for your StayEase hotels.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              variant="secondary"
              onClick={() => void loadHotels()}
              disabled={isLoading}
            >
              <RefreshCw
                className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              Refresh
            </Button>
            <Button type="button" variant="primary" onClick={openCreateModal}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add hotel
            </Button>
          </div>
        </div>

        {isLoading && (
          <div
            aria-busy="true"
            aria-label="Loading manager hotels"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            <ManagerHotelCardSkeleton />
            <ManagerHotelCardSkeleton />
            <ManagerHotelCardSkeleton />
          </div>
        )}

        {!isLoading && error && (
          <Card padding="lg" className="space-y-4">
            <Alert variant="error">{error}</Alert>
            <div>
              <Button
                type="button"
                variant="secondary"
                onClick={() => void loadHotels()}
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Retry
              </Button>
            </div>
          </Card>
        )}

        {!isLoading && !error && hotels.length === 0 && (
          <Card
            padding="lg"
            className="flex flex-col items-center border-dashed py-16 text-center"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--se-brand-soft)] text-[var(--se-brand-text)]">
              <Building2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="font-display mt-4 text-2xl font-bold text-[var(--se-text)]">
              No hotels yet
            </h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-[var(--se-text-muted)]">
              Add your first property to start listing rooms on StayEase. New
              hotels are active automatically.
            </p>
            <Button
              type="button"
              variant="primary"
              className="mt-6"
              onClick={openCreateModal}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add your first hotel
            </Button>
          </Card>
        )}

        {!isLoading && !error && hotels.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {hotels.map((hotel, index) => {
              const coverPhoto =
                hotel.photos?.find((photo) => Boolean(photo?.trim())) ?? null;
              const amenities = (hotel.amenities ?? [])
                .map((amenity) => amenity?.trim())
                .filter((amenity): amenity is string => Boolean(amenity));
              const visibleAmenities = amenities.slice(0, 3);
              const remainingAmenities =
                amenities.length - visibleAmenities.length;

              return (
                <div
                  key={hotel.id}
                  className="stagger-item flex"
                  style={{ animationDelay: `${Math.min(index * 35, 220)}ms` }}
                >
                  <Card
                    interactive
                    padding="none"
                    className="flex w-full flex-col overflow-hidden"
                  >
                    <Link
                      to={`/manager/hotels/${hotel.id}`}
                      className="group relative aspect-[16/10] w-full overflow-hidden bg-[var(--se-surface-soft)]"
                    >
                      <ImageWithFallback
                        src={coverPhoto}
                        sampleKey={getHotelSampleKey(hotel.id)}
                        alt={hotel.name}
                        className="se-card-img h-full w-full"
                      />
                      <div className="absolute left-3 top-3">
                        <Badge variant={hotel.active ? 'success' : 'neutral'}>
                          {hotel.active ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                    </Link>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="min-w-0">
                        <Link
                          to={`/manager/hotels/${hotel.id}`}
                          className="font-display block truncate text-lg font-bold text-[var(--se-text)] transition hover:text-[var(--se-brand-text)]"
                        >
                          {hotel.name}
                        </Link>
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-[var(--se-text-muted)]">
                          <MapPin
                            className="h-3.5 w-3.5 shrink-0 text-[var(--se-brand)]"
                            aria-hidden="true"
                          />
                          <span className="truncate">{hotel.city}</span>
                        </p>
                      </div>

                      <div className="mt-3.5 flex flex-wrap gap-1.5">
                        {visibleAmenities.length > 0 ? (
                          <>
                            {visibleAmenities.map((amenity) => {
                              const Icon = getAmenityIcon(amenity);
                              return (
                                <span
                                  key={amenity}
                                  className="inline-flex items-center gap-1 rounded-full bg-[var(--se-surface-soft)] px-2.5 py-1 text-xs font-medium text-[var(--se-text)]"
                                >
                                  <Icon
                                    className="h-3 w-3 shrink-0 text-[var(--se-brand)]"
                                    aria-hidden="true"
                                  />
                                  {amenity}
                                </span>
                              );
                            })}
                            {remainingAmenities > 0 && (
                              <span className="inline-flex items-center rounded-full bg-[var(--se-surface-soft)] px-2.5 py-1 text-xs font-medium text-[var(--se-text-muted)]">
                                +{remainingAmenities} more
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="text-xs italic text-[var(--se-text-muted)]">
                            No amenities listed
                          </span>
                        )}
                      </div>

                      <div className="mt-auto flex items-center gap-2 border-t border-[var(--se-border)] pt-4">
                        <Link
                          to={`/manager/hotels/${hotel.id}`}
                          className="btn-press inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--se-brand-cta)] px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[var(--se-brand-hover)]"
                        >
                          Manage rooms
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEditModal(hotel)}
                          aria-label={`Edit ${hotel.name}`}
                          title="Edit hotel"
                          className="btn-press flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--se-border)] bg-[var(--se-surface)] text-[var(--se-text)] hover:bg-[var(--se-surface-soft)]"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError(null);
                            setHotelToDelete(hotel);
                          }}
                          aria-label={`Delete ${hotel.name}`}
                          title="Delete hotel"
                          className="btn-press flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-red-200 bg-[var(--se-surface)] text-red-700 hover:bg-red-50 dark:border-red-800/70 dark:text-red-300 dark:hover:bg-red-950/50"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </Card>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {formMode && (
        <HotelFormModal
          mode={formMode}
          initialHotel={formMode === 'edit' ? (editingHotel ?? undefined) : undefined}
          isSubmitting={isSaving}
          error={formError}
          onClose={closeFormModal}
          onSubmit={(payload) => void handleFormSubmit(payload)}
        />
      )}

      {hotelToDelete && (
        <ConfirmDeleteModal
          title={`Delete "${hotelToDelete.name}"?`}
          description="This permanently removes the hotel and its details. The backend may reject deletion if active dependencies exist."
          confirmLabel="Delete hotel"
          isDeleting={isDeleting}
          error={deleteError}
          onClose={() => {
            if (!isDeleting) {
              setHotelToDelete(null);
              setDeleteError(null);
            }
          }}
          onConfirm={() => void handleConfirmDelete()}
        />
      )}
    </div>
  );
}
