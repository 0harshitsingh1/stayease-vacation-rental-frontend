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
} from '../services/adminHotels';
import { Alert } from '../components/common/Alert';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { ConfirmDeleteModal } from '../components/common/ConfirmDeleteModal';
import { HotelFormModal } from '../components/manager/HotelFormModal';
import { ImageWithFallback } from '../components/common/ImageWithFallback';
import { Skeleton } from '../components/common/Skeleton';
import { useToast } from '../hooks/useToast';
import { getAmenityIcon } from '../utils/amenityIcons';
import { getHotelSampleKey } from '../utils/sampleImages';
import { ApiRequestError } from '../types/api';
import type { Hotel, HotelMutationPayload } from '../types/hotel';

function ManagerHotelCardSkeleton() {
  return (
    <Card padding="none" className="overflow-hidden rounded-3xl">
      <Skeleton className="aspect-[16/10] w-full rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-6 w-2/3 rounded-lg" />
        <Skeleton className="h-4 w-1/3 rounded-lg" />
        <div className="flex gap-1.5 pt-1">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
        <div className="flex gap-2 border-t border-[var(--se-border)] pt-4">
          <Skeleton className="h-11 flex-1 rounded-full" />
          <Skeleton className="h-11 w-11 rounded-full" />
          <Skeleton className="h-11 w-11 rounded-full" />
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

  const activeCount = hotels.filter((hotel) => hotel.active).length;

  return (
    <div className="min-h-[calc(100vh-72px)] bg-[var(--se-bg)]">
      {/* Atmospheric Hero Header Band matching Explore, Destinations & My Bookings */}
      <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-[#121629] via-[#1b1834] to-[#0f172a] py-10 text-white sm:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#ff4d6d]/22 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-[#7c3aed]/24 blur-3xl"
        />

        <div className="se-container relative z-10 mx-auto flex max-w-[1200px] flex-wrap items-end justify-between gap-5">
          <div>
            <span className="font-modern inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-white/90 backdrop-blur-md">
              <Building2 className="h-3.5 w-3.5 text-[#ff9eb0]" aria-hidden="true" />
              Hotel Manager
            </span>
            <h1 className="font-modern mt-3 text-[clamp(1.9rem,4vw,3.1rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white">
              Your{' '}
              <span
                className="inline-block bg-gradient-to-r from-[#ff9eb0] via-[#ffd0a6] to-[#c4b5fd] bg-clip-text pr-1.5 font-normal italic text-transparent"
                style={{
                  fontFamily: 'var(--font-serif-italic)',
                  fontSize: '1.16em',
                }}
              >
                properties
              </span>
            </h1>
            <p className="mt-1.5 text-sm text-white/80">
              Create, update, and manage rooms, bookings, pricing, and reports for your StayEase hotels.
            </p>
            {!isLoading && !error && hotels.length > 0 && (
              <div className="font-modern mt-4 flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 font-medium text-white/90">
                  <span className="tabular-nums font-bold text-white">{hotels.length}</span>
                  {hotels.length === 1 ? 'property' : 'properties'}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/15 px-3 py-1 font-medium text-emerald-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                  <span className="tabular-nums font-bold">{activeCount}</span>
                  active
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void loadHotels()}
              disabled={isLoading}
              className="btn-press inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/22 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              Refresh
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="se-explore-search-btn font-modern btn-press inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-sm font-semibold text-white shadow-lg"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add hotel
            </button>
          </div>
        </div>
      </section>

      <main className="se-container page-enter mx-auto max-w-[1200px] py-8 sm:py-10">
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
          <Card padding="lg" className="space-y-4 rounded-3xl">
            <Alert variant="error">{error}</Alert>
            <div>
              <Button
                type="button"
                variant="secondary"
                className="rounded-full"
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
            className="flex flex-col items-center rounded-3xl border-dashed py-16 text-center"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ff4d6d]/15 via-[#f472b6]/15 to-[#7c3aed]/15 text-[#e11d74] dark:text-[#ff9eb0]">
              <Building2 className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 className="font-modern mt-4 text-2xl font-bold text-[var(--se-text)]">
              No hotels yet
            </h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-[var(--se-text-muted)]">
              Add your first property to start listing rooms on StayEase. New
              hotels are active automatically.
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="se-explore-search-btn font-modern btn-press mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-full px-6 text-sm font-semibold text-white shadow-lg"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add your first hotel
            </button>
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
                    className="flex w-full flex-col overflow-hidden rounded-3xl transition hover:border-[var(--se-brand)]/40"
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
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/45 to-transparent"
                      />
                      <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
                        <Badge variant={hotel.active ? 'success' : 'neutral'}>
                          {hotel.active ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      <span className="font-modern tabular-nums absolute right-3.5 top-3.5 rounded-full bg-black/45 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-md">
                        #{hotel.id}
                      </span>
                    </Link>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="min-w-0">
                        <Link
                          to={`/manager/hotels/${hotel.id}`}
                          className="font-modern block truncate text-lg font-bold tracking-[-0.015em] text-[var(--se-text)] transition hover:text-[var(--se-brand-text)]"
                        >
                          {hotel.name}
                        </Link>
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-[var(--se-text-muted)]">
                          <MapPin
                            className="h-3.5 w-3.5 shrink-0 text-[#e11d74] dark:text-[#ff9eb0]"
                            aria-hidden="true"
                          />
                          <span className="truncate">{hotel.city}</span>
                        </p>
                      </div>

                      <div className="mt-3.5 flex flex-wrap gap-1.5 pb-4">
                        {visibleAmenities.length > 0 ? (
                          <>
                            {visibleAmenities.map((amenity) => {
                              const Icon = getAmenityIcon(amenity);
                              return (
                                <span
                                  key={amenity}
                                  className="inline-flex items-center gap-1 rounded-full border border-[var(--se-border)] bg-[var(--se-surface-soft)] px-2.5 py-1 text-xs font-medium text-[var(--se-text)]"
                                >
                                  <Icon
                                    className="h-3 w-3 shrink-0 text-[#7c3aed] dark:text-[#c4b5fd]"
                                    aria-hidden="true"
                                  />
                                  {amenity}
                                </span>
                              );
                            })}
                            {remainingAmenities > 0 && (
                              <span className="inline-flex items-center rounded-full border border-[var(--se-border)] bg-[var(--se-surface-soft)] px-2.5 py-1 text-xs font-medium text-[var(--se-text-muted)]">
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
                          className="se-explore-search-btn font-modern btn-press inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white shadow-sm"
                        >
                          Manage rooms
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEditModal(hotel)}
                          aria-label={`Edit ${hotel.name}`}
                          title="Edit hotel"
                          className="btn-press flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] text-[var(--se-text)] transition hover:border-[var(--se-brand)]/40 hover:bg-[var(--se-surface-soft)]"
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
                          className="btn-press flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-red-200 bg-[var(--se-surface)] text-red-700 transition hover:bg-red-50 dark:border-red-800/70 dark:text-red-300 dark:hover:bg-red-950/50"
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
