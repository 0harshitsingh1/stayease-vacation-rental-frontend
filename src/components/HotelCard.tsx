import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { formatInr } from '../lib/hotelSearch';
import { getFallbackHotelPhoto } from '../lib/stockPhotos';
import type { HotelSearchResultItem } from '../types/hotel';
import { ImageWithFallback } from './ImageWithFallback';

interface HotelCardProps {
  item: HotelSearchResultItem;
  backToSearch?: string;
}

export function HotelCard({ item, backToSearch }: HotelCardProps) {
  const { hotel, price } = item;
  const fallback = getFallbackHotelPhoto(hotel.id);
  const coverPhoto =
    hotel.photos && hotel.photos.length > 0 ? hotel.photos[0] : null;
  const amenities = hotel.amenities?.filter(Boolean) ?? [];
  const visibleAmenities = amenities.slice(0, 3);
  const remainingAmenities = amenities.length - visibleAmenities.length;
  const address = hotel.contactInfo?.address?.trim() || null;

  const detailsSearch = (() => {
    if (!backToSearch) return '';
    const source = new URLSearchParams(backToSearch);
    const next = new URLSearchParams();
    for (const key of ['startDate', 'endDate', 'roomCount']) {
      const value = source.get(key);
      if (value) next.set(key, value);
    }
    const qs = next.toString();
    return qs ? `?${qs}` : '';
  })();

  return (
    <Link
      to={`/hotels/${hotel.id}${detailsSearch}`}
      state={backToSearch ? { backToSearch } : undefined}
      className="se-card group flex w-full flex-col overflow-hidden rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--se-brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--se-bg)]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--se-surface-soft)]">
        <ImageWithFallback
          src={coverPhoto}
          fallbackSrc={fallback.url}
          alt={coverPhoto ? `${hotel.name} in ${hotel.city}` : fallback.alt}
          className="se-card-img h-full w-full"
        />
        <span
          className={`absolute left-3.5 top-3.5 rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md ${
            hotel.active
              ? 'bg-emerald-950/65 text-emerald-100'
              : 'bg-neutral-900/75 text-neutral-100'
          }`}
        >
          {hotel.active ? 'Available' : 'Inactive'}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="min-w-0">
          <h2 className="font-display truncate text-xl font-semibold text-[var(--se-text)] transition group-hover:text-[var(--se-brand)]">
            {hotel.name}
          </h2>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-[var(--se-text-muted)]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--se-brand)]" />
            <span className="truncate">{hotel.city}</span>
          </p>
        </div>

        <p className="mt-2 truncate text-xs text-[var(--se-text-muted)]/85">
          {address ?? 'Address provided upon booking'}
        </p>

        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {visibleAmenities.length > 0 ? (
            <>
              {visibleAmenities.map((amenity) => (
                <span
                  key={amenity}
                  className="rounded-full bg-[var(--se-surface-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--se-text)]"
                >
                  {amenity}
                </span>
              ))}
              {remainingAmenities > 0 && (
                <span className="rounded-full bg-[var(--se-surface-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--se-text-muted)]">
                  +{remainingAmenities} more
                </span>
              )}
            </>
          ) : (
            <span className="text-xs italic text-[var(--se-text-muted)]/75">
              Amenities not listed
            </span>
          )}
        </div>

        <div className="mt-auto flex items-end justify-between border-t border-[var(--se-border)] pt-4">
          <div>
            <span className="font-display tabular-nums text-xl font-semibold text-[var(--se-text)]">
              {formatInr(price)}
            </span>
            <span className="ml-1.5 text-xs text-[var(--se-text-muted)]">
              avg / room / night
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--se-brand)] transition group-hover:translate-x-0.5">
            View
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
