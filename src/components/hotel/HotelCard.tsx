import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { getAmenityIcon } from '../../utils/amenityIcons';
import { formatInr } from '../../utils/hotelSearch';
import { getHotelSampleKey, getMatchedHotelFallback } from '../../utils/sampleImages';
import type { HotelSearchResultItem } from '../../types/hotel';
import { ImageWithFallback } from '../common/ImageWithFallback';

interface HotelCardProps {
  item: HotelSearchResultItem;
  backToSearch?: string;
}

export function HotelCard({ item, backToSearch }: HotelCardProps) {
  const { hotel, price } = item;
  const coverPhoto =
    hotel.photos?.find((photo) => Boolean(photo?.trim())) ?? null;
  const amenities = (hotel.amenities ?? [])
    .map((amenity) => amenity?.trim())
    .filter((amenity): amenity is string => Boolean(amenity));
  const visibleAmenities = amenities.slice(0, 3);
  const remainingAmenities = amenities.length - visibleAmenities.length;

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
      className="se-card group flex w-full flex-col overflow-hidden rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--se-brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--se-bg)]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--se-surface-soft)]">
        <ImageWithFallback
          src={coverPhoto}
          sampleKey={getHotelSampleKey(hotel.id)}
          fallbackSrc={getMatchedHotelFallback(hotel.id, `${hotel.name} ${hotel.city}`)}
          alt={
            coverPhoto
              ? `${hotel.name} in ${hotel.city}`
              : `${hotel.name} in ${hotel.city} — curated stay photo`
          }
          className="se-card-img h-full w-full"
        />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="min-w-0">
          <h2 className="font-display truncate text-base font-bold text-[var(--se-text)] transition group-hover:text-[var(--se-brand-text)] sm:text-lg">
            {hotel.name}
          </h2>
          <p className="mt-0.5 flex items-center gap-1 text-sm text-[var(--se-text-muted)]">
            <MapPin
              className="h-3.5 w-3.5 shrink-0 text-[var(--se-brand)]"
              aria-hidden="true"
            />
            <span className="truncate">{hotel.city}</span>
          </p>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {visibleAmenities.length > 0 ? (
            <>
              {visibleAmenities.map((amenity) => {
                const Icon = getAmenityIcon(amenity);
                return (
                  <span
                    key={amenity}
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--se-surface-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--se-text)]"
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
                <span className="inline-flex items-center rounded-full bg-[var(--se-surface-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--se-text-muted)]">
                  +{remainingAmenities}
                </span>
              )}
            </>
          ) : (
            <span className="text-xs text-[var(--se-text-muted)]">
              Amenities not listed
            </span>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--se-border)] pt-3">
          <p className="tabular-nums min-w-0 truncate text-sm text-[var(--se-text-muted)]">
            <span className="font-display text-lg font-bold text-[var(--se-text)]">
              {formatInr(price)}
            </span>{' '}
            / night
          </p>
          <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-[var(--se-brand-text)]">
            View
            <ArrowRight
              className="se-arrow-nudge h-3.5 w-3.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </Link>
  );
}
