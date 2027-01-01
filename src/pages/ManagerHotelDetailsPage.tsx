import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  BedDouble,
  CalendarCheck2,
  CalendarDays,
  DoorOpen,
  LocateFixed,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Trash2,
  Users,
} from 'lucide-react';
import {
  createManagerRoom,
  deleteManagerHotel,
  deleteManagerRoom,
  getManagerHotelById,
  getManagerHotelRooms,
  updateManagerHotel,
  updateManagerRoom,
} from '../services/adminHotels';
import { Alert } from '../components/common/Alert';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { ConfirmDeleteModal } from '../components/common/ConfirmDeleteModal';
import { HotelFormModal } from '../components/manager/HotelFormModal';
import { ImageWithFallback } from '../components/common/ImageWithFallback';
import { ManagerAvailabilityTab } from '../components/manager/ManagerAvailabilityTab';
import { ManagerBookingsTab } from '../components/manager/ManagerBookingsTab';
import { ManagerReportsTab } from '../components/manager/ManagerReportsTab';
import { RoomFormModal } from '../components/manager/RoomFormModal';
import { Skeleton } from '../components/common/Skeleton';
import { useToast } from '../hooks/useToast';
import { getAmenityIcon } from '../utils/amenityIcons';
import { formatInr } from '../utils/hotelSearch';
import {
  getHotelSampleGallery,
  getHotelSampleKey,
  getMatchedRoomFallback,
  getRoomSampleKey,
} from '../utils/sampleImages';
import { ApiRequestError } from '../types/api';
import type {
  Hotel,
  HotelMutationPayload,
  Room,
  RoomMutationPayload,
} from '../types/hotel';

function ManagerDetailsSkeleton() {
  return (
    <div
      className="space-y-8"
      aria-busy="true"
      aria-label="Loading hotel and rooms"
    >
      <Skeleton className="aspect-[16/7] w-full rounded-3xl" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-44 w-full rounded-3xl" />
        <Skeleton className="h-44 w-full rounded-3xl" />
      </div>
      <div className="space-y-4">
        <Skeleton className="h-12 w-full max-w-lg rounded-full" />
        <Skeleton className="h-44 w-full rounded-3xl" />
        <Skeleton className="h-44 w-full rounded-3xl" />
      </div>
    </div>
  );
}

export function ManagerHotelDetailsPage() {
  const { hotelId } = useParams<{ hotelId: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const isValidHotelId =
    Boolean(hotelId) && /^\d+$/.test(hotelId ?? '') && Number(hotelId) > 0;

  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<
    'rooms' | 'bookings' | 'reports' | 'availability'
  >('rooms');

  // Hotel edit & delete
  const [isEditingHotel, setIsEditingHotel] = useState(false);
  const [isSavingHotel, setIsSavingHotel] = useState(false);
  const [hotelFormError, setHotelFormError] = useState<string | null>(null);
  const hotelSaveRef = useRef(false);

  const [confirmDeleteHotel, setConfirmDeleteHotel] = useState(false);
  const [isDeletingHotel, setIsDeletingHotel] = useState(false);
  const [deleteHotelError, setDeleteHotelError] = useState<string | null>(null);
  const hotelDeleteRef = useRef(false);

  // Room create, edit (from list data — no GET single room), delete
  const [roomFormMode, setRoomFormMode] = useState<'create' | 'edit' | null>(
    null,
  );
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [isSavingRoom, setIsSavingRoom] = useState(false);
  const [roomFormError, setRoomFormError] = useState<string | null>(null);
  const roomSaveRef = useRef(false);

  const [roomToDelete, setRoomToDelete] = useState<Room | null>(null);
  const [isDeletingRoom, setIsDeletingRoom] = useState(false);
  const [deleteRoomError, setDeleteRoomError] = useState<string | null>(null);
  const roomDeleteRef = useRef(false);

  const loadData = useCallback(
    async (signal?: { cancelled: boolean }) => {
      if (!isValidHotelId || !hotelId) {
        setError('Invalid hotel ID.');
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);
      try {
        const [hotelData, roomsData] = await Promise.all([
          getManagerHotelById(hotelId),
          getManagerHotelRooms(hotelId),
        ]);
        if (!signal?.cancelled) {
          setHotel(hotelData);
          setRooms(Array.isArray(roomsData) ? roomsData : []);
          setActivePhotoIndex(0);
        }
      } catch (err) {
        if (!signal?.cancelled) {
          setError(
            err instanceof ApiRequestError
              ? err.message
              : 'Failed to load hotel details and rooms.',
          );
        }
      } finally {
        if (!signal?.cancelled) {
          setIsLoading(false);
        }
      }
    },
    [hotelId, isValidHotelId],
  );

  useEffect(() => {
    const signal = { cancelled: false };
    void loadData(signal);
    return () => {
      signal.cancelled = true;
    };
  }, [loadData]);

  const realPhotos = useMemo(
    () =>
      (hotel?.photos ?? [])
        .map((photo) => photo?.trim())
        .filter((photo): photo is string => Boolean(photo)),
    [hotel?.photos],
  );

  const galleryItems = useMemo(() => {
    const id = hotel?.id ?? hotelId ?? 0;
    if (realPhotos.length > 0) {
      return realPhotos.map((url, idx) => ({
        url,
        sampleKey: getHotelSampleKey(id, idx + 1),
        isSample: false,
      }));
    }
    return getHotelSampleGallery(
      id,
      4,
      `${hotel?.name ?? ''} ${hotel?.city ?? ''}`,
    ).map((entry) => ({
      url: entry.url,
      sampleKey: entry.key,
      isSample: true,
    }));
  }, [realPhotos, hotel?.id, hotel?.name, hotel?.city, hotelId]);

  const safePhotoIdx =
    galleryItems.length > 0
      ? Math.min(activePhotoIndex, galleryItems.length - 1)
      : 0;

  async function handleSaveHotel(payload: HotelMutationPayload) {
    if (!hotel || hotelSaveRef.current) return;
    hotelSaveRef.current = true;
    setIsSavingHotel(true);
    setHotelFormError(null);

    try {
      const updated = await updateManagerHotel(hotel.id, payload);
      setHotel(updated);
      setIsEditingHotel(false);
      setActivePhotoIndex(0);
      showToast(`Updated "${updated.name}".`, 'success');
    } catch (err) {
      const message =
        err instanceof ApiRequestError
          ? err.message
          : 'Unable to update hotel. Please try again.';
      setHotelFormError(message);
      showToast(message, 'error');
    } finally {
      hotelSaveRef.current = false;
      setIsSavingHotel(false);
    }
  }

  async function handleDeleteHotel() {
    if (!hotel || hotelDeleteRef.current) return;
    hotelDeleteRef.current = true;
    setIsDeletingHotel(true);
    setDeleteHotelError(null);

    try {
      await deleteManagerHotel(hotel.id);
      showToast(`Deleted "${hotel.name}".`, 'success');
      navigate('/manager', { replace: true });
    } catch (err) {
      const message =
        err instanceof ApiRequestError
          ? err.message
          : 'Unable to delete hotel. Please try again.';
      setDeleteHotelError(message);
      showToast(message, 'error');
    } finally {
      hotelDeleteRef.current = false;
      setIsDeletingHotel(false);
    }
  }

  async function handleSaveRoom(payload: RoomMutationPayload) {
    if (!hotel || roomSaveRef.current) return;
    roomSaveRef.current = true;
    setIsSavingRoom(true);
    setRoomFormError(null);

    try {
      if (roomFormMode === 'edit' && editingRoom) {
        const updated = await updateManagerRoom(
          hotel.id,
          editingRoom.id,
          payload,
        );
        setRooms((prev) =>
          prev.map((item) => (item.id === editingRoom.id ? updated : item)),
        );
        showToast(`Updated room "${updated.type}".`, 'success');
      } else {
        const created = await createManagerRoom(hotel.id, payload);
        setRooms((prev) => [...prev, created]);
        showToast(`Created room "${created.type}".`, 'success');
      }
      setRoomFormMode(null);
      setEditingRoom(null);
    } catch (err) {
      const message =
        err instanceof ApiRequestError
          ? err.message
          : 'Unable to save room. Please try again.';
      setRoomFormError(message);
      showToast(message, 'error');
    } finally {
      roomSaveRef.current = false;
      setIsSavingRoom(false);
    }
  }

  async function handleDeleteRoom() {
    if (!hotel || !roomToDelete || roomDeleteRef.current) return;
    const target = roomToDelete;
    roomDeleteRef.current = true;
    setIsDeletingRoom(true);
    setDeleteRoomError(null);

    try {
      await deleteManagerRoom(hotel.id, target.id);
      setRooms((prev) => prev.filter((item) => item.id !== target.id));
      setRoomToDelete(null);
      showToast(`Deleted room "${target.type}".`, 'success');
    } catch (err) {
      const message =
        err instanceof ApiRequestError
          ? err.message
          : 'Unable to delete room. Please try again.';
      setDeleteRoomError(message);
      showToast(message, 'error');
    } finally {
      roomDeleteRef.current = false;
      setIsDeletingRoom(false);
    }
  }

  const amenities = (hotel?.amenities ?? [])
    .map((a) => a?.trim())
    .filter((a): a is string => Boolean(a));
  const contactInfo = hotel?.contactInfo ?? null;
  const contactItems = [
    {
      label: 'Address',
      value: contactInfo?.address?.trim() || null,
      icon: MapPin,
      iconClass: 'bg-rose-50 text-[#e11d74] dark:bg-rose-950/50 dark:text-[#ff9eb0]',
    },
    {
      label: 'Phone',
      value: contactInfo?.phoneNumber?.trim() || null,
      icon: Phone,
      iconClass: 'bg-violet-50 text-[#7c3aed] dark:bg-violet-950/50 dark:text-[#c4b5fd]',
    },
    {
      label: 'Email',
      value: contactInfo?.email?.trim() || null,
      icon: Mail,
      iconClass: 'bg-cyan-50 text-[#0891b2] dark:bg-cyan-950/50 dark:text-[#67e8f9]',
    },
    {
      label: 'Location',
      value: contactInfo?.location?.trim() || null,
      icon: LocateFixed,
      iconClass: 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-300',
    },
  ];

  const managementTabs = [
    { id: 'rooms', label: 'Rooms', icon: BedDouble, count: rooms.length },
    { id: 'bookings', label: 'Bookings', icon: CalendarCheck2 },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'availability', label: 'Availability', icon: CalendarDays },
  ] as const;

  return (
    <div className="min-h-[calc(100vh-72px)] bg-[var(--se-bg)]">
      {/* Atmospheric Hero Header Band matching Explore, Destinations & My Bookings */}
      <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-[#121629] via-[#1b1834] to-[#0f172a] pb-12 pt-8 text-white sm:pb-14 sm:pt-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#ff4d6d]/22 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-[#7c3aed]/24 blur-3xl"
        />

        <div className="se-container relative z-10 mx-auto max-w-[1200px]">
          <Link
            to="/manager"
            className="font-modern btn-press inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white/95 backdrop-blur-md transition hover:bg-white/20 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to your hotels
          </Link>

          {!isLoading && !error && hotel ? (
            <header className="mt-6 flex flex-wrap items-end justify-between gap-5">
              <div className="min-w-0 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Badge variant={hotel.active ? 'success' : 'neutral'}>
                    {hotel.active ? 'Active' : 'Inactive'}
                  </Badge>
                  <span className="font-modern tabular-nums rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-white/85">
                    Hotel #{hotel.id}
                  </span>
                </div>
                <h1 className="font-modern mt-3 text-[clamp(1.85rem,3.8vw,2.9rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white">
                  {hotel.name}
                </h1>
                <p className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-white/80">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                    <MapPin
                      className="h-4 w-4 text-[#ff9eb0]"
                      aria-hidden="true"
                    />
                    {hotel.city}
                  </span>
                  {contactInfo?.address?.trim() && (
                    <>
                      <span aria-hidden="true" className="text-white/40">
                        ·
                      </span>
                      <span className="wrap-anywhere">
                        {contactInfo.address.trim()}
                      </span>
                    </>
                  )}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setHotelFormError(null);
                    setIsEditingHotel(true);
                  }}
                  className="font-modern btn-press inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/22 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  Edit hotel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDeleteHotelError(null);
                    setConfirmDeleteHotel(true);
                  }}
                  className="font-modern btn-press inline-flex min-h-[44px] items-center gap-2 rounded-full border border-red-400/35 bg-red-500/20 px-5 text-sm font-semibold text-red-100 backdrop-blur-md transition hover:bg-red-500/30"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Delete
                </button>
              </div>
            </header>
          ) : (
            <div className="mt-6">
              <h1 className="font-modern text-[clamp(1.8rem,3.5vw,2.6rem)] font-bold tracking-[-0.03em] text-white">
                Property{' '}
                <span
                  className="inline-block bg-gradient-to-r from-[#ff9eb0] via-[#ffd0a6] to-[#c4b5fd] bg-clip-text pr-1.5 font-normal italic text-transparent"
                  style={{
                    fontFamily: 'var(--font-serif-italic)',
                    fontSize: '1.16em',
                  }}
                >
                  workspace
                </span>
              </h1>
            </div>
          )}
        </div>
      </section>

      <main className="se-container page-enter relative z-10 mx-auto -mt-7 max-w-[1200px] pb-12 sm:pb-14">
        {isLoading && <ManagerDetailsSkeleton />}

        {!isLoading && error && (
          <Card padding="lg" className="space-y-4 rounded-3xl shadow-lg">
            <Alert variant="error">{error}</Alert>
            {isValidHotelId && (
              <div>
                <Button
                  type="button"
                  variant="secondary"
                  className="rounded-full"
                  onClick={() => void loadData()}
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  Retry
                </Button>
              </div>
            )}
          </Card>
        )}

        {!isLoading && !error && hotel && (
          <div className="space-y-8">
            {/* Gallery Preview */}
            <section className="space-y-3" aria-label="Hotel photos">
              <div className="overflow-hidden rounded-3xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] shadow-[var(--se-shadow-card)]">
                <div className="aspect-[16/9] w-full sm:aspect-[16/7]">
                  <ImageWithFallback
                    src={
                      galleryItems[safePhotoIdx]?.isSample
                        ? null
                        : galleryItems[safePhotoIdx]?.url
                    }
                    sampleKey={galleryItems[safePhotoIdx]?.sampleKey}
                    fallbackSrc={galleryItems[safePhotoIdx]?.url}
                    alt={`${hotel.name} photo ${safePhotoIdx + 1}`}
                    className="h-full w-full"
                    eager
                  />
                </div>
              </div>
              {galleryItems.length > 1 && (
                <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
                  {galleryItems.map((item, idx) => (
                    <button
                      key={`${item.sampleKey}-${idx}`}
                      type="button"
                      onClick={() => setActivePhotoIndex(idx)}
                      aria-label={`View photo ${idx + 1}`}
                      aria-pressed={idx === safePhotoIdx}
                      className={`h-16 w-24 shrink-0 overflow-hidden rounded-2xl border-2 transition ${
                        idx === safePhotoIdx
                          ? 'border-[#ff4d6d] ring-2 ring-[#ff4d6d]/25'
                          : 'border-[var(--se-border)] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <ImageWithFallback
                        src={item.isSample ? null : item.url}
                        sampleKey={item.sampleKey}
                        fallbackSrc={item.url}
                        alt={`${hotel.name} thumbnail ${idx + 1}`}
                        className="h-full w-full"
                        compact
                      />
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* Amenities & Contact Info */}
            <div className="grid gap-6 lg:grid-cols-2">
              <Card padding="lg" className="rounded-3xl">
                <h2 className="font-modern text-xl font-bold tracking-[-0.02em] text-[var(--se-text)]">
                  Amenities
                </h2>
                {amenities.length > 0 ? (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {amenities.map((amenity) => {
                      const Icon = getAmenityIcon(amenity);
                      return (
                        <li
                          key={amenity}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--se-border)] bg-[var(--se-surface-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--se-text)]"
                        >
                          <Icon
                            className="h-3.5 w-3.5 text-[#e11d74] dark:text-[#ff9eb0]"
                            aria-hidden="true"
                          />
                          {amenity}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm italic text-[var(--se-text-muted)]">
                    No amenities added yet. Click Edit hotel to add amenities.
                  </p>
                )}
              </Card>

              <Card padding="lg" className="rounded-3xl">
                <h2 className="font-modern text-xl font-bold tracking-[-0.02em] text-[var(--se-text)]">
                  Contact details
                </h2>
                <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                  {contactItems.map(({ label, value, icon: Icon, iconClass }) => (
                    <div
                      key={label}
                      className="flex items-start gap-3 rounded-2xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] p-3.5"
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <dt className="font-modern text-[11px] font-bold uppercase tracking-wider text-[var(--se-text-muted)]">
                          {label}
                        </dt>
                        <dd className="wrap-anywhere mt-0.5 text-sm font-medium text-[var(--se-text)]">
                          {value ?? (
                            <span className="font-normal italic text-[var(--se-text-muted)]">
                              Not provided
                            </span>
                          )}
                        </dd>
                      </div>
                    </div>
                  ))}
                </dl>
              </Card>
            </div>

            {/* Management Tabs: Rooms, Bookings, Reports, Availability */}
            <div className="border-t border-[var(--se-border)] pt-6">
              <div
                role="tablist"
                aria-label="Hotel management sections"
                className="no-scrollbar inline-flex max-w-full gap-1.5 overflow-x-auto rounded-full border border-[var(--se-border)] bg-[var(--se-surface-soft)] p-1.5"
              >
                {managementTabs.map(({ id, label, icon: Icon, ...rest }) => {
                  const isSelected = activeTab === id;
                  const count = 'count' in rest ? rest.count : undefined;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setActiveTab(id)}
                      className={`font-modern btn-press inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                        isSelected
                          ? 'bg-gradient-to-r from-[#ff4d6d] to-[#7c3aed] text-white shadow-md'
                          : 'text-[var(--se-text)] hover:bg-[var(--se-surface)] hover:text-[var(--se-brand-text)]'
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{label}</span>
                      {count !== undefined && (
                        <span
                          className={`tabular-nums rounded-full px-2 py-0.5 text-xs font-bold ${
                            isSelected
                              ? 'bg-white/22 text-white'
                              : 'bg-[var(--se-surface)] text-[var(--se-text-muted)]'
                          }`}
                        >
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {activeTab === 'rooms' && (
              <div role="tabpanel" className="space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h2 className="font-modern text-2xl font-bold tracking-[-0.02em] text-[var(--se-text)] sm:text-3xl">
                      Rooms
                    </h2>
                    <p className="mt-1 text-sm text-[var(--se-text-muted)]">
                      {rooms.length}{' '}
                      {rooms.length === 1 ? 'room type' : 'room types'} configured
                      for this hotel.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingRoom(null);
                      setRoomFormError(null);
                      setRoomFormMode('create');
                    }}
                    className="se-explore-search-btn font-modern btn-press inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-sm font-semibold text-white shadow-md"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add room
                  </button>
                </div>

                {rooms.length === 0 ? (
                  <Card
                    padding="lg"
                    className="flex flex-col items-center rounded-3xl border-dashed py-14 text-center"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ff4d6d]/15 via-[#f472b6]/15 to-[#7c3aed]/15 text-[#e11d74] dark:text-[#ff9eb0]">
                      <BedDouble className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h3 className="font-modern mt-3 text-xl font-bold text-[var(--se-text)]">
                      No rooms added yet
                    </h3>
                    <p className="mt-1.5 max-w-md text-sm text-[var(--se-text-muted)]">
                      Add a room type to make this hotel bookable. New rooms get
                      availability automatically.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingRoom(null);
                        setRoomFormError(null);
                        setRoomFormMode('create');
                      }}
                      className="se-explore-search-btn font-modern btn-press mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 text-sm font-semibold text-white shadow-md"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Add first room
                    </button>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {rooms.map((room, index) => {
                      const roomPhoto =
                        room.photos?.find((p) => Boolean(p?.trim())) ?? null;
                      const roomAmenities = (room.amenities ?? [])
                        .map((a) => a?.trim())
                        .filter((a): a is string => Boolean(a));

                      return (
                        <div
                          key={room.id}
                          className="stagger-item"
                          style={{
                            animationDelay: `${Math.min(index * 40, 200)}ms`,
                          }}
                        >
                          <Card
                            interactive
                            padding="none"
                            className="flex flex-col overflow-hidden rounded-3xl transition hover:border-[var(--se-brand)]/40 sm:flex-row"
                          >
                            <div className="aspect-[4/3] w-full shrink-0 overflow-hidden bg-[var(--se-surface-soft)] sm:aspect-auto sm:w-64">
                              <ImageWithFallback
                                src={roomPhoto}
                                sampleKey={getRoomSampleKey(room.id)}
                                fallbackSrc={getMatchedRoomFallback(room.id, room.type)}
                                alt={room.type}
                                className="se-card-img h-full w-full"
                              />
                            </div>

                            <div className="flex flex-1 flex-col p-5 sm:p-6">
                              <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                  <h3 className="font-modern text-xl font-bold tracking-[-0.015em] text-[var(--se-text)]">
                                    {room.type}
                                  </h3>
                                  <div className="mt-2.5 flex flex-wrap items-center gap-3 text-sm text-[var(--se-text-muted)]">
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-[#0891b2] dark:bg-cyan-950/50 dark:text-[#67e8f9]">
                                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                                      Up to {room.capacity}{' '}
                                      {room.capacity === 1 ? 'guest' : 'guests'}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-[#7c3aed] dark:bg-violet-950/50 dark:text-[#c4b5fd]">
                                      <DoorOpen className="h-3.5 w-3.5" aria-hidden="true" />
                                      {room.totalCount}{' '}
                                      {room.totalCount === 1 ? 'room' : 'rooms'}
                                    </span>
                                  </div>
                                </div>

                                <div className="text-left sm:text-right">
                                  <p className="font-modern tabular-nums text-2xl font-bold tracking-[-0.02em] text-[var(--se-text)]">
                                    {formatInr(room.basePrice)}
                                  </p>
                                  <p className="text-xs text-[var(--se-text-muted)]">
                                    base price / night
                                  </p>
                                </div>
                              </div>

                              {roomAmenities.length > 0 && (
                                <div className="mt-4 flex flex-wrap gap-1.5">
                                  {roomAmenities.map((amenity) => {
                                    const Icon = getAmenityIcon(amenity);
                                    return (
                                      <span
                                        key={amenity}
                                        className="inline-flex items-center gap-1 rounded-full border border-[var(--se-border)] bg-[var(--se-surface-soft)] px-2.5 py-1 text-xs font-medium text-[var(--se-text)]"
                                      >
                                        <Icon
                                          className="h-3 w-3 text-[#e11d74] dark:text-[#ff9eb0]"
                                          aria-hidden="true"
                                        />
                                        {amenity}
                                      </span>
                                    );
                                  })}
                                </div>
                              )}

                              <div className="mt-auto flex flex-wrap items-center justify-end gap-2 border-t border-[var(--se-border)] pt-4">
                                <button
                                  type="button"
                                  onClick={() => {
                                    // Edit directly using data from the room list (no GET single room).
                                    setEditingRoom(room);
                                    setRoomFormError(null);
                                    setRoomFormMode('edit');
                                  }}
                                  className="font-modern btn-press inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] px-4 py-2 text-xs font-semibold text-[var(--se-text)] transition hover:border-[var(--se-brand)]/40 hover:bg-[var(--se-surface-soft)]"
                                >
                                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                  Edit room
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDeleteRoomError(null);
                                    setRoomToDelete(room);
                                  }}
                                  className="font-modern btn-press inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-red-200 bg-[var(--se-surface)] px-4 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50 dark:border-red-800/70 dark:text-red-300 dark:hover:bg-red-950/50"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  Delete
                                </button>
                              </div>
                            </div>
                          </Card>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'bookings' && (
              <div role="tabpanel">
                <ManagerBookingsTab hotelId={hotel.id} />
              </div>
            )}

            {activeTab === 'reports' && (
              <div role="tabpanel">
                <ManagerReportsTab hotelId={hotel.id} />
              </div>
            )}

            {activeTab === 'availability' && (
              <div role="tabpanel">
                <ManagerAvailabilityTab rooms={rooms} />
              </div>
            )}
          </div>
        )}
      </main>

      {isEditingHotel && hotel && (
        <HotelFormModal
          mode="edit"
          initialHotel={hotel}
          isSubmitting={isSavingHotel}
          error={hotelFormError}
          onClose={() => {
            if (!isSavingHotel) {
              setIsEditingHotel(false);
              setHotelFormError(null);
            }
          }}
          onSubmit={(payload) => void handleSaveHotel(payload)}
        />
      )}

      {confirmDeleteHotel && hotel && (
        <ConfirmDeleteModal
          title={`Delete "${hotel.name}"?`}
          description="This permanently removes the hotel and its details. The backend may reject deletion if active dependencies exist."
          confirmLabel="Delete hotel"
          isDeleting={isDeletingHotel}
          error={deleteHotelError}
          onClose={() => {
            if (!isDeletingHotel) {
              setConfirmDeleteHotel(false);
              setDeleteHotelError(null);
            }
          }}
          onConfirm={() => void handleDeleteHotel()}
        />
      )}

      {roomFormMode && (
        <RoomFormModal
          mode={roomFormMode}
          initialRoom={
            roomFormMode === 'edit' ? (editingRoom ?? undefined) : undefined
          }
          isSubmitting={isSavingRoom}
          error={roomFormError}
          onClose={() => {
            if (!isSavingRoom) {
              setRoomFormMode(null);
              setEditingRoom(null);
              setRoomFormError(null);
            }
          }}
          onSubmit={(payload) => void handleSaveRoom(payload)}
        />
      )}

      {roomToDelete && (
        <ConfirmDeleteModal
          title={`Delete room "${roomToDelete.type}"?`}
          description="This permanently removes this room type from the hotel. The backend may reject deletion if active dependencies exist."
          confirmLabel="Delete room"
          isDeleting={isDeletingRoom}
          error={deleteRoomError}
          onClose={() => {
            if (!isDeletingRoom) {
              setRoomToDelete(null);
              setDeleteRoomError(null);
            }
          }}
          onConfirm={() => void handleDeleteRoom()}
        />
      )}
    </div>
  );
}
