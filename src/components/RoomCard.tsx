import { useState } from 'react';
import { DoorOpen, Loader2, Users } from 'lucide-react';
import { formatInr } from '../lib/hotelSearch';
import { getFallbackRoomPhoto } from '../lib/stockPhotos';
import type { Room } from '../types/hotel';
import { Button } from './Button';
import { ImageWithFallback } from './ImageWithFallback';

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
  const photos = room.photos?.filter(Boolean) ?? [];
  const amenities = room.amenities?.filter(Boolean) ?? [];
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const fallback = getFallbackRoomPhoto(room.id);
  const activePhoto = photos[selectedPhotoIndex] ?? null;

  return (
    <article className="se-card flex flex-col overflow-hidden rounded-3xl sm:flex-row">
      <div className="flex flex-col sm:w-72 sm:shrink-0">
        <div className="relative aspect-[4/3] w-full flex-1 overflow-hidden bg-[var(--se-surface-soft)] sm:aspect-auto sm:min-h-[220px]">
          <ImageWithFallback
            src={activePhoto}
            fallbackSrc={fallback.url}
            alt={activePhoto ? room.type : fallback.alt}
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
                className={`h-10 w-14 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                  index === selectedPhotoIndex
                    ? 'border-[var(--se-brand)]'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <ImageWithFallback
                  src={photo}
                  alt={`${room.type} thumbnail ${index + 1}`}
                  className="h-full w-full"
                  placeholderLabel=""
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-semibold text-[var(--se-text)]">
              {room.type}
            </h3>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-[var(--se-text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 text-[var(--se-brand)]" />
                Up to {room.capacity} {room.capacity === 1 ? 'guest' : 'guests'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <DoorOpen className="h-4 w-4 text-[var(--se-brand)]" />
                {room.totalCount} {room.totalCount === 1 ? 'room' : 'rooms'}{' '}
                total
              </span>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <p className="font-display tabular-nums text-2xl font-semibold text-[var(--se-text)]">
              {formatInr(room.basePrice)}
            </p>
            <p className="text-xs text-[var(--se-text-muted)]">
              base price / night
            </p>
          </div>
        </div>

        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--se-text-muted)]">
            Room amenities
          </p>
          {amenities.length > 0 ? (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {amenities.map((amenity) => (
                <span
                  key={amenity}
                  className="rounded-full bg-[var(--se-surface-soft)] px-2.5 py-1 text-xs font-medium text-[var(--se-text)]"
                >
                  {amenity}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-1.5 text-sm italic text-[var(--se-text-muted)]/75">
              No amenities listed for this room.
            </p>
          )}
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[var(--se-border)] pt-4">
          <span className="text-xs text-[var(--se-text-muted)]">
            Exact total is returned at checkout.
          </span>
          <Button
            type="button"
            variant="primary"
            onClick={() => onBook(room)}
            disabled={isBooking || disableBooking}
            className="min-w-[120px]"
          >
            {isBooking ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Booking...
              </>
            ) : (
              'Book'
            )}
          </Button>
        </div>
      </div>
    </article>
  );
}
