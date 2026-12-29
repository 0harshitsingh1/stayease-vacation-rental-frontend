import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import {
  ArrowLeft,
  BedDouble,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Images,
  LocateFixed,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { initBooking } from '../api/bookings';
import { getHotelInfo } from '../api/hotels';
import { Alert } from '../components/Alert';
import {
  BookingDatesModal,
  type BookingStaySelection,
} from '../components/BookingDatesModal';
import { Button } from '../components/Button';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { RoomCard } from '../components/RoomCard';
import { useAuth } from '../context/useAuth';
import { useToast } from '../context/useToast';
import { useDialogFocus } from '../hooks/useDialogFocus';
import {
  savePendingBookingId,
  savePendingBookingSnapshot,
} from '../lib/bookingStorage';
import {
  formatInr,
  getTodayDateString,
  isValidDateString,
} from '../lib/hotelSearch';
import { getFallbackHotelPhoto } from '../lib/stockPhotos';
import { ApiRequestError } from '../types/api';
import type { HotelInfoResponse, Room } from '../types/hotel';

interface DetailsLocationState {
  backToSearch?: string;
}

function parseStaySelection(
  searchParams: URLSearchParams,
): BookingStaySelection | null {
  const startDate = searchParams.get('startDate') ?? '';
  const endDate = searchParams.get('endDate') ?? '';
  const rawRoomCount = searchParams.get('roomCount');
  const roomsCount = rawRoomCount !== null ? Number(rawRoomCount) : NaN;
  const today = getTodayDateString();

  if (
    !isValidDateString(startDate) ||
    startDate < today ||
    !isValidDateString(endDate) ||
    endDate < startDate ||
    !Number.isInteger(roomsCount) ||
    roomsCount < 1
  ) {
    return null;
  }

  return { checkInDate: startDate, checkOutDate: endDate, roomsCount };
}

function HotelDetailsSkeleton() {
  return (
    <div
      className="space-y-8"
      aria-busy="true"
      aria-label="Loading hotel details"
    >
      <div className="space-y-3">
        <div className="h-10 w-1/2 animate-pulse rounded-xl bg-[var(--se-surface-soft)]" />
        <div className="h-4 w-1/4 animate-pulse rounded bg-[var(--se-surface-soft)]" />
      </div>
      <div className="aspect-[16/7] w-full animate-pulse rounded-[2rem] bg-[var(--se-surface-soft)]" />
      <div className="grid gap-8 lg:grid-cols-[1.65fr_1fr]">
        <div className="space-y-6">
          <div className="h-48 animate-pulse rounded-3xl bg-[var(--se-surface-soft)]" />
          <div className="h-56 animate-pulse rounded-3xl bg-[var(--se-surface-soft)]" />
        </div>
        <div className="h-80 animate-pulse rounded-3xl bg-[var(--se-surface-soft)]" />
      </div>
    </div>
  );
}

export function HotelDetailsPage() {
  const { hotelId } = useParams<{ hotelId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, isInitializing } = useAuth();
  const { showToast } = useToast();
  const state = (location.state as DetailsLocationState | null) ?? null;

  const [info, setInfo] = useState<HotelInfoResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCounter, setRetryCounter] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingRoomId, setBookingRoomId] = useState<number | null>(null);
  const [isDatesModalOpen, setIsDatesModalOpen] = useState(false);
  const [pendingRoom, setPendingRoom] = useState<Room | null>(null);
  const bookingInFlightRef = useRef(false);
  const lightboxRef = useDialogFocus<HTMLDivElement>(
    lightboxIndex !== null,
    () => setLightboxIndex(null),
  );

  const staySelection = useMemo(
    () => parseStaySelection(searchParams),
    [searchParams],
  );

  const isValidHotelId =
    Boolean(hotelId) && /^\d+$/.test(hotelId ?? '') && Number(hotelId) > 0;

  useEffect(() => {
    setLightboxIndex(null);

    if (!isValidHotelId || !hotelId) {
      setInfo(null);
      setError('Invalid hotel ID.');
      setIsLoading(false);
      return;
    }

    let isCancelled = false;
    setIsLoading(true);
    setError(null);

    async function fetchHotelDetails() {
      try {
        const data = await getHotelInfo(hotelId!);
        if (!isCancelled) {
          setInfo(data);
        }
      } catch (err) {
        if (!isCancelled) {
          if (err instanceof ApiRequestError) {
            setError(err.message);
          } else {
            setError('Failed to load hotel details. Please try again.');
          }
          setInfo(null);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    void fetchHotelDetails();

    return () => {
      isCancelled = true;
    };
  }, [hotelId, isValidHotelId, retryCounter]);

  const photos = useMemo(
    () => info?.hotel?.photos?.filter(Boolean) ?? [],
    [info?.hotel?.photos],
  );

  // Keyboard controls for photo lightbox
  useEffect(() => {
    if (lightboxIndex === null || photos.length === 0) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setLightboxIndex(null);
      } else if (event.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev + 1) % photos.length,
        );
      } else if (event.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev - 1 + photos.length) % photos.length,
        );
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, photos.length]);

  async function startBooking(room: Room, selection: BookingStaySelection) {
    if (!info?.hotel) {
      return;
    }

    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('startDate', selection.checkInDate);
    nextParams.set('endDate', selection.checkOutDate);
    nextParams.set('roomCount', String(selection.roomsCount));
    const nextSearch = `?${nextParams.toString()}`;

    if (!isAuthenticated) {
      showToast('Please log in to complete your booking.', 'info');
      navigate('/login', {
        state: {
          from: {
            pathname: location.pathname,
            search: nextSearch,
          },
        },
      });
      return;
    }

    if (bookingInFlightRef.current) {
      return;
    }

    bookingInFlightRef.current = true;
    setBookingRoomId(room.id);
    setBookingError(null);

    try {
      const booking = await initBooking({
        hotelId: info.hotel.id,
        roomId: room.id,
        checkInDate: selection.checkInDate,
        checkOutDate: selection.checkOutDate,
        roomsCount: selection.roomsCount,
      });

      const snapshot = {
        booking,
        hotelId: info.hotel.id,
        hotelName: info.hotel.name,
        roomType: room.type,
      };
      savePendingBookingId(booking.id);
      savePendingBookingSnapshot(snapshot);
      showToast(`Room held for 10 minutes (Booking #${booking.id}).`, 'success');

      navigate(`/bookings/${booking.id}`, { state: snapshot });
    } catch (err) {
      const message =
        err instanceof ApiRequestError
          ? err.message
          : 'Unable to start your booking. Please try again.';
      setBookingError(message);
      showToast(message, 'error');
    } finally {
      bookingInFlightRef.current = false;
      setBookingRoomId(null);
    }
  }

  function handleBookClick(room: Room) {
    if (bookingInFlightRef.current || isInitializing) {
      return;
    }
    setBookingError(null);

    if (!staySelection) {
      setPendingRoom(room);
      setIsDatesModalOpen(true);
      return;
    }

    void startBooking(room, staySelection);
  }

  function handleDatesConfirmed(selection: BookingStaySelection) {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('startDate', selection.checkInDate);
    nextParams.set('endDate', selection.checkOutDate);
    nextParams.set('roomCount', String(selection.roomsCount));
    setSearchParams(nextParams, { replace: true });

    const roomToBook = pendingRoom;
    setPendingRoom(null);
    setIsDatesModalOpen(false);

    if (roomToBook) {
      void startBooking(roomToBook, selection);
    } else {
      showToast('Stay dates updated.', 'success');
    }
  }

  function scrollToRooms() {
    document
      .getElementById('rooms-section')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const backHref = state?.backToSearch
    ? `/hotels/search${state.backToSearch}`
    : '/hotels/search';
  const backLabel = state?.backToSearch ? 'Back to results' : 'Search stays';

  const hotel = info?.hotel;
  const rooms = useMemo(() => info?.rooms ?? [], [info?.rooms]);
  const amenities = hotel?.amenities?.filter(Boolean) ?? [];
  const contactInfo = hotel?.contactInfo ?? null;
  const fallback = getFallbackHotelPhoto(hotel?.id ?? hotelId ?? 0);

  const lowestBasePrice = useMemo(() => {
    if (rooms.length === 0) return null;
    return Math.min(...rooms.map((r) => r.basePrice));
  }, [rooms]);

  const contactItems = [
    {
      label: 'Address',
      value: contactInfo?.address?.trim() || null,
      icon: MapPin,
    },
    {
      label: 'Phone',
      value: contactInfo?.phoneNumber?.trim() || null,
      icon: Phone,
    },
    {
      label: 'Email',
      value: contactInfo?.email?.trim() || null,
      icon: Mail,
    },
    {
      label: 'Location',
      value: contactInfo?.location?.trim() || null,
      icon: LocateFixed,
    },
  ];

  const gridSidePhotos = photos.slice(1, 5);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          to={backHref}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--se-border)] bg-[var(--se-surface)] px-4 py-2 text-sm font-medium text-[var(--se-text)] transition hover:bg-[var(--se-surface-soft)]"
        >
          <ArrowLeft className="h-4 w-4" />
          {backLabel}
        </Link>
      </div>

      {isLoading && <HotelDetailsSkeleton />}

      {!isLoading && error && (
        <div className="space-y-4">
          <Alert variant="error">{error}</Alert>
          {isValidHotelId && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => setRetryCounter((count) => count + 1)}
            >
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
          )}
        </div>
      )}

      {!isLoading && !error && hotel && (
        <div className="space-y-10">
          {/* Header */}
          <header className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl font-semibold text-[var(--se-text)] sm:text-5xl">
                {hotel.name}
              </h1>
              <p className="mt-2 flex items-center gap-1.5 text-base text-[var(--se-text-muted)]">
                <MapPin className="h-4 w-4 text-[var(--se-brand)]" />
                <span>{hotel.city}</span>
              </p>
            </div>
            <span
              className={`inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                hotel.active
                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:ring-emerald-800/60'
                  : 'bg-[var(--se-surface-soft)] text-[var(--se-text-muted)] ring-1 ring-[var(--se-border)]'
              }`}
            >
              {hotel.active ? 'Available for booking' : 'Currently inactive'}
            </span>
          </header>

          {/* Editorial Photo Gallery */}
          <section aria-label="Hotel photos" className="relative">
            {photos.length >= 3 ? (
              <div className="grid gap-3 overflow-hidden rounded-[2rem] border border-[var(--se-border)] md:grid-cols-4 md:grid-rows-2 md:h-[440px]">
                <button
                  type="button"
                  onClick={() => setLightboxIndex(0)}
                  aria-label={`Open photo 1 of ${hotel.name}`}
                  className="group relative aspect-[4/3] overflow-hidden bg-[var(--se-surface-soft)] md:col-span-2 md:row-span-2 md:aspect-auto"
                >
                  <ImageWithFallback
                    src={photos[0]}
                    fallbackSrc={fallback.url}
                    alt={`${hotel.name} — primary view`}
                    className="h-full w-full transition duration-300 group-hover:scale-[1.03]"
                  />
                </button>

                {gridSidePhotos.map((photo, offset) => {
                  const idx = offset + 1;
                  return (
                    <button
                      key={`${photo}-${idx}`}
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      aria-label={`Open photo ${idx + 1} of ${hotel.name}`}
                      className="group relative hidden overflow-hidden bg-[var(--se-surface-soft)] md:block"
                    >
                      <ImageWithFallback
                        src={photo}
                        fallbackSrc={fallback.url}
                        alt={`${hotel.name} — view ${idx + 1}`}
                        className="h-full w-full transition duration-300 group-hover:scale-[1.05]"
                      />
                    </button>
                  );
                })}
              </div>
            ) : (
              <button
                type="button"
                disabled={photos.length === 0}
                onClick={() => photos.length > 0 && setLightboxIndex(0)}
                className="group relative block aspect-[16/9] w-full overflow-hidden rounded-[2rem] border border-[var(--se-border)] bg-[var(--se-surface-soft)] sm:aspect-[16/7] disabled:cursor-default"
              >
                <ImageWithFallback
                  src={photos[0] ?? null}
                  fallbackSrc={fallback.url}
                  alt={photos[0] ? hotel.name : fallback.alt}
                  className="h-full w-full transition duration-300 group-hover:scale-[1.02]"
                />
              </button>
            )}

            {photos.length > 1 && (
              <button
                type="button"
                onClick={() => setLightboxIndex(0)}
                className="btn-press absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full border border-white/40 bg-black/55 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md hover:bg-black/70"
              >
                <Images className="h-4 w-4" />
                View all {photos.length} photos
              </button>
            )}
          </section>

          {/* Two-column Content + Sticky Booking Card */}
          <div className="grid gap-10 lg:grid-cols-[1.65fr_1fr] lg:items-start">
            <div className="space-y-10">
              {/* Amenities */}
              <section className="rounded-3xl border border-[var(--se-border)] bg-[var(--se-surface)] p-6 shadow-xs sm:p-7">
                <h2 className="font-display text-2xl font-semibold text-[var(--se-text)]">
                  What this place offers
                </h2>
                {amenities.length > 0 ? (
                  <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                    {amenities.map((amenity) => (
                      <li
                        key={amenity}
                        className="flex items-center gap-3 rounded-2xl bg-[var(--se-surface-soft)] px-4 py-3 text-sm font-medium text-[var(--se-text)]"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--se-brand)]" />
                        <span>{amenity}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm italic text-[var(--se-text-muted)]">
                    Amenities have not been listed for this property yet.
                  </p>
                )}
              </section>

              {/* Contact Info */}
              <section className="rounded-3xl border border-[var(--se-border)] bg-[var(--se-surface)] p-6 shadow-xs sm:p-7">
                <h2 className="font-display text-2xl font-semibold text-[var(--se-text)]">
                  Contact &amp; location
                </h2>
                {contactInfo ? (
                  <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                    {contactItems.map(({ label, value, icon: Icon }) => (
                      <div
                        key={label}
                        className="flex items-start gap-3 rounded-2xl bg-[var(--se-surface-soft)] p-4"
                      >
                        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--se-brand)]" />
                        <div className="min-w-0">
                          <dt className="text-[11px] font-semibold uppercase tracking-wider text-[var(--se-text-muted)]">
                            {label}
                          </dt>
                          <dd className="wrap-anywhere mt-1 text-sm font-medium text-[var(--se-text)]">
                            {value ?? (
                              <span className="font-normal italic text-[var(--se-text-muted)]/80">
                                Not provided
                              </span>
                            )}
                          </dd>
                        </div>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="mt-3 text-sm italic text-[var(--se-text-muted)]">
                    Contact information is not available for this property.
                  </p>
                )}
              </section>

              {/* Rooms */}
              <section id="rooms-section" className="scroll-mt-24 space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[var(--se-text)] sm:text-3xl">
                      Choose your room
                    </h2>
                    <p className="mt-1 text-sm text-[var(--se-text-muted)]">
                      {rooms.length}{' '}
                      {rooms.length === 1 ? 'room type' : 'room types'} listed
                    </p>
                  </div>
                </div>

                {bookingError && <Alert variant="error">{bookingError}</Alert>}

                {!isAuthenticated && !isInitializing && (
                  <Alert variant="info">
                    You&apos;ll be asked to log in before holding a room. Your
                    selected dates and rooms are kept when you return.
                  </Alert>
                )}

                {rooms.length === 0 ? (
                  <div className="flex flex-col items-center rounded-3xl border border-dashed border-[var(--se-border)] bg-[var(--se-surface)] px-6 py-14 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--se-surface-soft)] text-[var(--se-text-muted)]">
                      <BedDouble className="h-6 w-6" />
                    </div>
                    <h3 className="font-display mt-3 text-xl font-semibold text-[var(--se-text)]">
                      No rooms listed yet
                    </h3>
                    <p className="mt-1 text-sm text-[var(--se-text-muted)]">
                      This property does not have any room types available to
                      display.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {rooms.map((room) => (
                      <RoomCard
                        key={room.id}
                        room={room}
                        onBook={handleBookClick}
                        isBooking={bookingRoomId === room.id}
                        disableBooking={
                          isInitializing ||
                          (bookingRoomId !== null && bookingRoomId !== room.id)
                        }
                      />
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Sticky Booking Summary Card */}
            <aside className="lg:sticky lg:top-24">
              <div className="rounded-3xl border border-[var(--se-border)] bg-[var(--se-surface)] p-6 se-shadow-soft">
                <div className="flex items-baseline justify-between gap-2">
                  {lowestBasePrice !== null ? (
                    <div>
                      <span className="text-xs font-medium text-[var(--se-text-muted)]">
                        From
                      </span>
                      <p className="font-display tabular-nums text-3xl font-semibold text-[var(--se-text)]">
                        {formatInr(lowestBasePrice)}
                        <span className="font-sans ml-1.5 text-sm font-normal text-[var(--se-text-muted)]">
                          / night
                        </span>
                      </p>
                    </div>
                  ) : (
                    <p className="font-display text-xl font-semibold text-[var(--se-text)]">
                      Reserve your stay
                    </p>
                  )}
                </div>

                <div className="mt-5 overflow-hidden rounded-2xl border border-[var(--se-border)]">
                  <button
                    type="button"
                    onClick={() => {
                      setPendingRoom(null);
                      setIsDatesModalOpen(true);
                    }}
                    className="grid w-full grid-cols-2 divide-x divide-[var(--se-border)] text-left transition hover:bg-[var(--se-surface-soft)]"
                  >
                    <div className="p-3.5">
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--se-text-muted)]">
                        Check-in
                      </span>
                      <span className="mt-0.5 block text-sm font-semibold text-[var(--se-text)]">
                        {staySelection?.checkInDate ?? 'Add date'}
                      </span>
                    </div>
                    <div className="p-3.5">
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--se-text-muted)]">
                        Check-out
                      </span>
                      <span className="mt-0.5 block text-sm font-semibold text-[var(--se-text)]">
                        {staySelection?.checkOutDate ?? 'Add date'}
                      </span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPendingRoom(null);
                      setIsDatesModalOpen(true);
                    }}
                    className="flex w-full items-center justify-between border-t border-[var(--se-border)] p-3.5 text-left transition hover:bg-[var(--se-surface-soft)]"
                  >
                    <div>
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--se-text-muted)]">
                        Rooms
                      </span>
                      <span className="mt-0.5 block text-sm font-semibold text-[var(--se-text)]">
                        {staySelection
                          ? `${staySelection.roomsCount} ${staySelection.roomsCount === 1 ? 'room' : 'rooms'}`
                          : 'Select rooms'}
                      </span>
                    </div>
                    <Calendar className="h-4 w-4 text-[var(--se-brand)]" />
                  </button>
                </div>

                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  className="mt-5 w-full"
                  onClick={scrollToRooms}
                >
                  {rooms.length > 0 ? 'Select a room' : 'No rooms available'}
                </Button>

                <p className="mt-3 text-center text-xs text-[var(--se-text-muted)]">
                  Exact total is calculated by the server when you hold a room.
                </p>

                <div className="mt-5 space-y-2.5 border-t border-[var(--se-border)] pt-4 text-xs text-[var(--se-text-muted)]">
                  <p className="flex items-center gap-2">
                    <Clock3 className="h-4 w-4 shrink-0 text-[var(--se-brand)]" />
                    10-minute room hold once you proceed to checkout
                  </p>
                  <p className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--se-brand)]" />
                    Secure Stripe payment &amp; instant confirmation check
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightboxIndex !== null && photos.length > 0 && (
        <div
          ref={lightboxRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label="Photo gallery"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/92 p-4 backdrop-blur-sm focus:outline-none"
        >
          <div className="flex w-full max-w-5xl items-center justify-between pb-4 text-white">
            <span className="text-sm font-medium text-white/80">
              {lightboxIndex + 1} / {photos.length}
            </span>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close gallery"
              className="btn-press rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative flex w-full max-w-5xl items-center justify-center">
            {photos.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + photos.length) % photos.length,
                  )
                }
                aria-label="Previous photo"
                className="btn-press absolute left-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur hover:bg-black/75"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <img
              src={photos[lightboxIndex]}
              alt={`${hotel?.name ?? 'Property'} photo ${lightboxIndex + 1}`}
              className="max-h-[75vh] w-auto rounded-2xl object-contain"
            />

            {photos.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % photos.length)
                }
                aria-label="Next photo"
                className="btn-press absolute right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur hover:bg-black/75"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      )}

      {isDatesModalOpen && (
        <BookingDatesModal
          title={pendingRoom ? `Book ${pendingRoom.type}` : 'Select your stay'}
          initialValues={staySelection ?? undefined}
          submitLabel={
            pendingRoom
              ? isAuthenticated
                ? 'Continue to booking'
                : 'Log in & continue'
              : 'Save dates'
          }
          onClose={() => {
            setIsDatesModalOpen(false);
            setPendingRoom(null);
          }}
          onConfirm={handleDatesConfirmed}
        />
      )}
    </main>
  );
}
