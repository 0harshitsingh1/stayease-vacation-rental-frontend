import { useState } from 'react';
import { DoorOpen, Loader2, Users } from 'lucide-react';
import { getAmenityIcon } from '../../utils/amenityIcons';
import { formatInr } from '../../utils/hotelSearch';
import { getMatchedRoomFallback, getRoomSampleKey } from '../../utils/sampleImages';
import type { Room } from '../../types/hotel';
import { ImageWithFallback } from '../common/ImageWithFallback';

interface RoomCardProps {
  room: Room;
  onBook: (room: Room) => void;
  isBooking?: boolean;
  disableBooking?: boolean;
}

export function RoomCard({
  room,
  onBook,
  isBooking = false,
  disableBooking = false,
}: RoomCardProps) {
  const photos = (room.photos ?? [])
    .map((photo) => photo?.trim())
    .filter((photo): photo is string => Boolean(photo));
  const amenities = (room.amenities ?? [])
    .map((amenity) => amenity?.trim())
    .filter((amenity): amenity is string => Boolean(amenity));
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const activePhoto = photos[selectedPhotoIndex] ?? null;

  return (
    <article className="se-card flex flex-col overflow-hidden rounded-2xl sm:flex-row">
      <div className="flex flex-col sm:w-72 sm:shrink-0">
        <div className="relative aspect-[4/3] w-full flex-1 overflow-hidden bg-[var(--se-surface-soft)] sm:aspect-auto sm:min-h-[220px]">
          <ImageWithFallback
            src={activePhoto}
            sampleKey={
              selectedPhotoIndex === 0
                ? getRoomSampleKey(room.id)
                : getRoomSampleKey(room.id, selectedPhotoIndex + 1)
            }
            fallbackSrc={getMatchedRoomFallback(room.id, room.type, selectedPhotoIndex)}
            alt={
              activePhoto
                ? `${room.type} photo ${selectedPhotoIndex + 1}`
                : `${room.type} — curated room photo`
            }
            className="se-card-img h-full w-full"
          />
        </div>
        {photos.length > 1 && (
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-[var(--se-border)] bg-[var(--se-surface-soft)] p-2">
            {photos.map((photo, index) => (
              <button
                key={`${photo}-${index}`}
                type="button"
                onClick={() => setSelectedPhotoIndex(index)}
                aria-label={`View photo ${index + 1} for ${room.type}`}
                aria-pressed={index === selectedPhotoIndex}
                className={`h-11 w-14 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                  index === selectedPhotoIndex
                    ? 'border-[var(--se-brand)] ring-1 ring-[var(--se-brand)]/30'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <ImageWithFallback
                  src={photo}
                  sampleKey={getRoomSampleKey(room.id, index + 1)}
                  alt={`${room.type} thumbnail ${index + 1}`}
                  className="h-full w-full"
                  compact
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-bold text-[var(--se-text)]">
              {room.type}
            </h3>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-[var(--se-text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Users
                  className="h-4 w-4 text-[var(--se-brand)]"
                  aria-hidden="true"
                />
                Up to {room.capacity} {room.capacity === 1 ? 'guest' : 'guests'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <DoorOpen
                  className="h-4 w-4 text-[var(--se-brand)]"
                  aria-hidden="true"
                />
                {room.totalCount} {room.totalCount === 1 ? 'room' : 'rooms'}{' '}
                total
              </span>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <p className="font-display tabular-nums text-2xl font-bold text-[var(--se-text)]">
              {formatInr(room.basePrice)}
            </p>
            <p className="text-xs font-medium text-[var(--se-text-muted)]">
              starting price / night
            </p>
          </div>
        </div>

        <div className="mt-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--se-text-muted)]">
            Room amenities
          </p>
          {amenities.length > 0 ? (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {amenities.map((amenity) => {
                const Icon = getAmenityIcon(amenity);
                return (
                  <span
                    key={amenity}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--se-surface-soft)] px-2.5 py-1 text-xs font-medium text-[var(--se-text)]"
                  >
                    <Icon
                      className="h-3 w-3 shrink-0 text-[var(--se-brand)]"
                      aria-hidden="true"
                    />
                    {amenity}
                  </span>
                );
              })}
            </div>
          ) : (
            <p className="mt-1.5 text-sm italic text-[var(--se-text-muted)]">
              No amenities listed for this room.
            </p>
          )}
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[var(--se-border)] pt-4">
          <span className="text-xs text-[var(--se-text-muted)]">
            Exact total is returned by the server at checkout.
          </span>
          <button
            type="button"
            onClick={() => onBook(room)}
            disabled={isBooking || disableBooking}
            className="se-vhs-book-btn inline-flex min-h-[44px] min-w-[140px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold uppercase tracking-[0.08em] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff4d6d] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--se-surface)] disabled:cursor-not-allowed disabled:opacity-55"
          >
            <span
              aria-hidden="true"
              className="se-ripple-wave-ring se-ripple-wave-ring-1"
            />
            <span
              aria-hidden="true"
              className="se-ripple-wave-ring se-ripple-wave-ring-2"
            />
            <span
              aria-hidden="true"
              className="se-ripple-wave-ring se-ripple-wave-ring-3"
            />
            <span className="relative z-10 inline-flex items-center gap-2">
              {isBooking ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Booking...
                </>
              ) : (
                'Book'
              )}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}
