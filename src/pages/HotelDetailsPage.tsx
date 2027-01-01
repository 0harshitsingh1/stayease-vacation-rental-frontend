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
  ChevronLeft,
  ChevronRight,
  Clock3,
  Expand,
  LocateFixed,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { initBooking } from '../services/bookings';
import { getHotelInfo } from '../services/hotels';
import { Alert } from '../components/common/Alert';
import { Badge } from '../components/common/Badge';
import {
  BookingDatesModal,
  type BookingStaySelection,
} from '../components/booking/BookingDatesModal';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { ImageWithFallback } from '../components/common/ImageWithFallback';
import { RoomCard } from '../components/hotel/RoomCard';
import { Skeleton } from '../components/common/Skeleton';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { getAmenityIcon } from '../utils/amenityIcons';
import {
  savePendingBookingId,
  savePendingBookingSnapshot,
} from '../utils/bookingStorage';
import {
  formatInr,
  getTodayDateString,
  isValidDateString,
} from '../utils/hotelSearch';
import {
  getHotelSampleGallery,
  getHotelSampleKey,
} from '../utils/sampleImages';
import { ApiRequestError } from '../types/api';
import type { HotelInfoResponse, Room } from '../types/hotel';

interface DetailsLocationState {
  backToSearch?: string;
}

const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function formatShortDate(dateStr: string): string {
  if (!isValidDateString(dateStr)) return dateStr;
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return `${WEEKDAYS_SHORT[date.getDay()]}, ${d} ${MONTHS_SHORT[date.getMonth()]}`;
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
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-4 w-1/3" />
      </div>
      <div className="space-y-3">
        <Skeleton className="aspect-[16/9] w-full rounded-2xl sm:aspect-[16/7]" />
        <div className="flex gap-3">
          <Skeleton className="h-20 w-28 rounded-xl" />
          <Skeleton className="h-20 w-28 rounded-xl" />
          <Skeleton className="h-20 w-28 rounded-xl" />
          <Skeleton className="h-20 w-28 rounded-xl" />
        </div>
      </div>
      <div className="grid gap-8 lg:grid-cols-[1.65fr_1fr]">
        <div className="space-y-6">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-56 rounded-2xl" />
        </div>
        <Skeleton className="h-80 rounded-2xl" />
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
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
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
    setActivePhotoIndex(0);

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

  const realPhotos = useMemo(
    () =>
      (info?.hotel?.photos ?? [])
        .map((photo) => photo?.trim())
        .filter((photo): photo is string => Boolean(photo)),
    [info?.hotel?.photos],
  );

  // Use real backend photos whenever present; otherwise use 4 deterministic
  // temporary Picsum sample photos (`hotel-{id}-1` .. `hotel-{id}-4`).
  const galleryItems = useMemo(() => {
    const id = info?.hotel?.id ?? hotelId ?? 0;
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
      `${info?.hotel?.name ?? ''} ${info?.hotel?.city ?? ''}`,
    ).map((entry) => ({
      url: entry.url,
      sampleKey: entry.key,
      isSample: true,
    }));
  }, [realPhotos, info?.hotel?.id, info?.hotel?.name, info?.hotel?.city, hotelId]);

  const photosCount = galleryItems.length;
  const safeActiveIndex =
    photosCount > 0 ? Math.min(activePhotoIndex, photosCount - 1) : 0;
  const activeGalleryItem = galleryItems[safeActiveIndex] ?? null;

  // Keyboard controls for photo lightbox
  useEffect(() => {
    if (lightboxIndex === null || photosCount === 0) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setLightboxIndex(null);
      } else if (event.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev + 1) % photosCount,
        );
      } else if (event.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev - 1 + photosCount) % photosCount,
        );
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, photosCount]);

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
      showToast(
        `Room held for 10 minutes (Booking #${booking.id}).`,
        'success',
      );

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
  const amenities = (hotel?.amenities ?? [])
    .map((amenity) => amenity?.trim())
    .filter((amenity): amenity is string => Boolean(amenity));
  const contactInfo = hotel?.contactInfo ?? null;
  const headerAddress = contactInfo?.address?.trim() || null;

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

  return (
    <div className="min-h-[calc(100vh-72px)] bg-[var(--se-bg)] pb-24 lg:pb-0">
      <main className="se-container py-8 sm:py-10">
        <div className="mb-6">
          <Link
            to={backHref}
            className="btn-press inline-flex items-center gap-1.5 rounded-xl border border-[var(--se-border)] bg-[var(--se-surface)] px-4 py-2 text-sm font-semibold text-[var(--se-text)] shadow-[var(--se-shadow-sm)] hover:bg-[var(--se-surface-soft)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {backLabel}
          </Link>
        </div>

        {isLoading && <HotelDetailsSkeleton />}

        {!isLoading && error && (
          <Card padding="lg" className="space-y-4">
            <Alert variant="error">{error}</Alert>
            {isValidHotelId && (
              <div>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setRetryCounter((count) => count + 1)}
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  Retry
                </Button>
              </div>
            )}
          </Card>
        )}

        {!isLoading && !error && hotel && (
          <div className="page-enter space-y-10">
            {/* Header: name, city, and address */}
            <header className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 max-w-3xl">
                <h1 className="font-display text-3xl font-extrabold text-[var(--se-text)] sm:text-4xl lg:text-5xl">
                  {hotel.name}
                </h1>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-[var(--se-text-muted)]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--se-text)]">
                    <MapPin
                      className="h-4 w-4 shrink-0 text-[var(--se-brand)]"
                      aria-hidden="true"
                    />
                    {hotel.city}
                  </span>
                  <span aria-hidden="true" className="hidden sm:inline">
                    ·
                  </span>
                  <span className="wrap-anywhere">
                    {headerAddress ?? (
                      <span className="italic">Address not provided</span>
                    )}
                  </span>
                </div>
              </div>
              <Badge variant={hotel.active ? 'success' : 'neutral'}>
                {hotel.active ? 'Available for booking' : 'Currently inactive'}
              </Badge>
            </header>

            {/* Photo Gallery: One Large Image + Thumbnails */}
            <section aria-label="Hotel photo gallery" className="space-y-3">
              <div className="relative overflow-hidden rounded-2xl border border-[var(--se-border)] bg-[var(--se-surface-soft)] shadow-[var(--se-shadow-card)]">
                <button
                  type="button"
                  disabled={photosCount === 0}
                  onClick={() =>
                    photosCount > 0 && setLightboxIndex(safeActiveIndex)
                  }
                  aria-label={
                    photosCount > 0
                      ? `Open photo ${safeActiveIndex + 1} of ${photosCount} in fullscreen lightbox`
                      : `No photos available for ${hotel.name}`
                  }
                  className="group relative block aspect-[16/10] w-full overflow-hidden sm:aspect-[16/8] lg:aspect-[16/7] disabled:cursor-default focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--se-brand)]"
                >
                  <ImageWithFallback
                    src={activeGalleryItem?.isSample ? null : activeGalleryItem?.url}
                    sampleKey={activeGalleryItem?.sampleKey}
                    fallbackSrc={activeGalleryItem?.url}
                    alt={
                      activeGalleryItem
                        ? `${hotel.name} — ${activeGalleryItem.isSample ? 'sample ' : ''}photo ${safeActiveIndex + 1}`
                        : `No photo available for ${hotel.name}`
                    }
                    className="se-card-img h-full w-full"
                    eager
                  />
                </button>

                {photosCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(safeActiveIndex)}
                    className="btn-press absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#14121c]/75 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md hover:bg-[#14121c]/90"
                  >
                    <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                    {photosCount > 1
                      ? `View all ${photosCount} photos`
                      : 'View photo'}
                  </button>
                )}
              </div>

              {photosCount > 1 && (
                <div
                  className="no-scrollbar flex gap-3 overflow-x-auto pb-1"
                  role="group"
                  aria-label="Gallery thumbnails"
                >
                  {galleryItems.map((item, index) => {
                    const isSelected = index === safeActiveIndex;
                    return (
                      <button
                        key={`${item.sampleKey}-${index}`}
                        type="button"
                        onClick={() => setActivePhotoIndex(index)}
                        aria-label={`Show photo ${index + 1} of ${photosCount}`}
                        aria-pressed={isSelected}
                        className={`relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border-2 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--se-brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--se-bg)] ${
                          isSelected
                            ? 'border-[var(--se-brand)] shadow-sm'
                            : 'border-[var(--se-border)] opacity-75 hover:opacity-100'
                        }`}
                      >
                        <ImageWithFallback
                          src={item.isSample ? null : item.url}
                          sampleKey={item.sampleKey}
                          fallbackSrc={item.url}
                          alt={`${hotel.name} thumbnail ${index + 1}`}
                          className="h-full w-full"
                          compact
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Two-column Content + Sticky Booking Panel (Desktop) */}
            <div className="grid gap-8 lg:grid-cols-[1.65fr_1fr] lg:items-start">
              <div className="space-y-8">
                {/* Amenities with Icons */}
                <Card padding="lg">
                  <h2 className="font-display text-2xl font-bold text-[var(--se-text)]">
                    Amenities
                  </h2>
                  {amenities.length > 0 ? (
                    <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                      {amenities.map((amenity) => {
                        const Icon = getAmenityIcon(amenity);
                        return (
                          <li
                            key={amenity}
                            className="flex items-center gap-3 rounded-xl bg-[var(--se-surface-soft)] px-4 py-3 text-sm font-medium text-[var(--se-text)]"
                          >
                            <Icon
                              className="h-4 w-4 shrink-0 text-[var(--se-brand)]"
                              aria-hidden="true"
                            />
                            <span>{amenity}</span>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="mt-3 text-sm italic text-[var(--se-text-muted)]">
                      Amenities have not been listed for this property yet.
                    </p>
                  )}
                </Card>

                {/* Rooms */}
                <section id="rooms-section" className="scroll-mt-24 space-y-5">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-[var(--se-text)] sm:text-3xl">
                      Choose your room
                    </h2>
                    <p className="mt-1 text-sm text-[var(--se-text-muted)]">
                      {rooms.length}{' '}
                      {rooms.length === 1 ? 'room type' : 'room types'} listed
                    </p>
                  </div>

                  {bookingError && <Alert variant="error">{bookingError}</Alert>}

                  {!isAuthenticated && !isInitializing && (
                    <Alert variant="info">
                      You&apos;ll be asked to log in before holding a room. Your
                      selected dates and rooms are kept when you return.
                    </Alert>
                  )}

                  {rooms.length === 0 ? (
                    <Card
                      padding="lg"
                      className="flex flex-col items-center border-dashed py-14 text-center"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--se-brand-soft)] text-[var(--se-brand-text)]">
                        <BedDouble className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <h3 className="font-display mt-3 text-xl font-bold text-[var(--se-text)]">
                        No rooms listed yet
                      </h3>
                      <p className="mt-1 text-sm text-[var(--se-text-muted)]">
                        This property does not have any room types available to
                        display.
                      </p>
                    </Card>
                  ) : (
                    <div className="space-y-5">
                      {rooms.map((room, index) => (
                        <div
                          key={room.id}
                          className="stagger-item"
                          style={{
                            animationDelay: `${Math.min(index * 45, 220)}ms`,
                          }}
                        >
                          <RoomCard
                            room={room}
                            onBook={handleBookClick}
                            isBooking={bookingRoomId === room.id}
                            disableBooking={
                              isInitializing ||
                              (bookingRoomId !== null &&
                                bookingRoomId !== room.id)
                            }
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Contact Details */}
                <Card padding="lg">
                  <h2 className="font-display text-2xl font-bold text-[var(--se-text)]">
                    Contact details
                  </h2>
                  {contactInfo ? (
                    <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                      {contactItems.map(({ label, value, icon: Icon }) => (
                        <div
                          key={label}
                          className="flex items-start gap-3 rounded-xl bg-[var(--se-surface-soft)] p-4"
                        >
                          <Icon
                            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--se-brand)]"
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <dt className="text-[11px] font-bold uppercase tracking-wider text-[var(--se-text-muted)]">
                              {label}
                            </dt>
                            <dd className="wrap-anywhere mt-1 text-sm font-medium text-[var(--se-text)]">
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
                  ) : (
                    <p className="mt-3 text-sm italic text-[var(--se-text-muted)]">
                      Contact information is not available for this property.
                    </p>
                  )}
                </Card>
              </div>

              {/* Sticky Booking Panel (Desktop) */}
              <aside className="hidden lg:sticky lg:top-24 lg:block">
                <Card padding="lg" className="shadow-[var(--se-shadow-soft)]">
                  <div>
                    {lowestBasePrice !== null ? (
                      <>
                        <p className="text-xs font-medium text-[var(--se-text-muted)]">
                          Starting price
                        </p>
                        <p className="font-display tabular-nums mt-0.5 text-3xl font-bold text-[var(--se-text)]">
                          {formatInr(lowestBasePrice)}
                          <span className="font-sans ml-1.5 text-sm font-normal text-[var(--se-text-muted)]">
                            / night
                          </span>
                        </p>
                      </>
                    ) : (
                      <p className="font-display text-xl font-bold text-[var(--se-text)]">
                        Reserve your stay
                      </p>
                    )}
                  </div>

                  <div className="mt-5 overflow-hidden rounded-xl border border-[var(--se-border)]">
                    <button
                      type="button"
                      onClick={() => {
                        setPendingRoom(null);
                        setIsDatesModalOpen(true);
                      }}
                      className="grid w-full grid-cols-2 divide-x divide-[var(--se-border)] text-left transition hover:bg-[var(--se-surface-soft)]"
                    >
                      <div className="p-3.5">
                        <span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--se-text-muted)]">
                          Check-in
                        </span>
                        <span className="tabular-nums mt-0.5 block text-sm font-semibold text-[var(--se-text)]">
                          {staySelection
                            ? formatShortDate(staySelection.checkInDate)
                            : 'Add date'}
                        </span>
                      </div>
                      <div className="p-3.5">
                        <span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--se-text-muted)]">
                          Check-out
                        </span>
                        <span className="tabular-nums mt-0.5 block text-sm font-semibold text-[var(--se-text)]">
                          {staySelection
                            ? formatShortDate(staySelection.checkOutDate)
                            : 'Add date'}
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
                        <span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--se-text-muted)]">
                          Rooms
                        </span>
                        <span className="tabular-nums mt-0.5 block text-sm font-semibold text-[var(--se-text)]">
                          {staySelection
                            ? `${staySelection.roomsCount} ${staySelection.roomsCount === 1 ? 'room' : 'rooms'}`
                            : 'Select rooms'}
                        </span>
                      </div>
                      <Calendar
                        className="h-4 w-4 text-[var(--se-brand)]"
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <Button
                    type="button"
                    variant="primary"
                    size="lg"
                    className="mt-5 w-full"
                    disabled={rooms.length === 0}
                    onClick={scrollToRooms}
                  >
                    {rooms.length > 0 ? 'Choose a room' : 'No rooms available'}
                  </Button>

                  <p className="mt-3 text-center text-xs text-[var(--se-text-muted)]">
                    Exact total is calculated by the server when you hold a
                    room.
                  </p>

                  <div className="mt-5 space-y-2.5 border-t border-[var(--se-border)] pt-4 text-xs text-[var(--se-text-muted)]">
                    <p className="flex items-center gap-2">
                      <Clock3
                        className="h-4 w-4 shrink-0 text-[var(--se-brand)]"
                        aria-hidden="true"
                      />
                      10-minute room hold once you proceed to checkout
                    </p>
                    <p className="flex items-center gap-2">
                      <ShieldCheck
                        className="h-4 w-4 shrink-0 text-[var(--se-brand)]"
                        aria-hidden="true"
                      />
                      Secure Stripe payment &amp; confirmation status check
                    </p>
                  </div>
                </Card>
              </aside>
            </div>
          </div>
        )}
      </main>

      {/* Fixed Bottom Booking Bar (Mobile) showing selected dates */}
      {!isLoading && !error && hotel && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--se-border)] bg-[var(--se-surface)]/95 px-4 py-3 shadow-[0_-8px_24px_-12px_rgba(15,23,42,0.18)] backdrop-blur-md lg:hidden">
          <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setPendingRoom(null);
                setIsDatesModalOpen(true);
              }}
              className="min-w-0 text-left"
            >
              {lowestBasePrice !== null && (
                <p className="tabular-nums text-sm font-bold text-[var(--se-text)]">
                  {formatInr(lowestBasePrice)}{' '}
                  <span className="text-xs font-normal text-[var(--se-text-muted)]">
                    starting / night
                  </span>
                </p>
              )}
              <p className="tabular-nums mt-0.5 truncate text-xs font-medium text-[var(--se-brand-text)] underline decoration-dotted underline-offset-2">
                {staySelection
                  ? `${formatShortDate(staySelection.checkInDate)} → ${formatShortDate(staySelection.checkOutDate)} · ${staySelection.roomsCount} ${staySelection.roomsCount === 1 ? 'room' : 'rooms'}`
                  : 'Select dates & rooms'}
              </p>
            </button>

            <Button
              type="button"
              variant="primary"
              size="md"
              disabled={rooms.length === 0}
              onClick={scrollToRooms}
              className="shrink-0"
            >
              {rooms.length > 0 ? 'Choose room' : 'Unavailable'}
            </Button>
          </div>
        </div>
      )}

      {/* Keyboard-Accessible Lightbox */}
      {lightboxIndex !== null && photosCount > 0 && (
        <div
          ref={lightboxRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label="Photo gallery lightbox"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/92 p-4 backdrop-blur-sm focus:outline-none"
        >
          <div className="flex w-full max-w-5xl items-center justify-between pb-4 text-white">
            <span className="tabular-nums text-sm font-medium text-white/85">
              {lightboxIndex + 1} / {photosCount}
            </span>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close gallery"
              className="btn-press rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="relative flex w-full max-w-5xl items-center justify-center">
            {photosCount > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + photosCount) % photosCount,
                  )
                }
                aria-label="Previous photo"
                className="btn-press absolute left-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur hover:bg-black/80"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            )}

            <ImageWithFallback
              src={
                galleryItems[lightboxIndex]?.isSample
                  ? null
                  : galleryItems[lightboxIndex]?.url
              }
              sampleKey={galleryItems[lightboxIndex]?.sampleKey}
              fallbackSrc={galleryItems[lightboxIndex]?.url}
              alt={`${hotel?.name ?? 'Property'} photo ${lightboxIndex + 1}`}
              className="max-h-[75vh] min-h-[240px] w-auto max-w-full rounded-2xl object-contain"
              eager
            />

            {photosCount > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % photosCount)
                }
                aria-label="Next photo"
                className="btn-press absolute right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur hover:bg-black/80"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
          </div>

          {photosCount > 1 && (
            <div className="no-scrollbar mt-4 flex max-w-5xl gap-2 overflow-x-auto pb-1">
              {galleryItems.map((item, index) => (
                <button
                  key={`${item.sampleKey}-lb-${index}`}
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  aria-label={`Jump to photo ${index + 1}`}
                  aria-pressed={index === lightboxIndex}
                  className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                    index === lightboxIndex
                      ? 'border-[#e8475f]'
                      : 'border-white/20 opacity-60 hover:opacity-100'
                  }`}
                >
                  <ImageWithFallback
                    src={item.isSample ? null : item.url}
                    sampleKey={item.sampleKey}
                    fallbackSrc={item.url}
                    alt={`${hotel?.name ?? 'Property'} thumbnail ${index + 1}`}
                    className="h-full w-full"
                    compact
                  />
                </button>
              ))}
            </div>
          )}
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
    </div>
  );
}
