/**
 * Local curated fallback image helper for StayEase.
 *
 * When the backend provides real photos (`hotel.photos`, `room.photos`), those
 * are ALWAYS shown first. When photos are missing or fail to load, this helper
 * returns a matching local WebP photo of a real villa, hotel, or room saved in
 * `public/images/stays/` (zero external hotlinking, zero unrelated random images).
 *
 * To disable fallback photos and show only the plain StayEase placeholder,
 * set `USE_SAMPLE_IMAGES = false`.
 */

export const USE_SAMPLE_IMAGES = true;

export const HERO_IMAGE = {
  src: '/images/hero-stay.jpg',
  alt: 'Sunlit coastal resort wooden terrace with infinity pool, lounge chairs, and umbrellas overlooking calm turquoise water',
};

const HOTEL_STAY_IMAGES: { keywords: string[]; url: string }[] = [
  { keywords: ['villa', 'modern', 'pool', 'minimal'], url: '/images/stays/hotel-1.webp' },
  { keywords: ['resort', 'tropical', 'hill', 'garden', 'forest', 'nature'], url: '/images/stays/hotel-2.webp' },
  { keywords: ['boutique', 'business', 'city', 'grand', 'central'], url: '/images/stays/hotel-3.webp' },
  { keywords: ['palace', 'heritage', 'courtyard', 'oasis', 'royal', 'jaipur', 'udaipur'], url: '/images/stays/hotel-4.webp' },
  { keywords: ['beach', 'sea', 'coast', 'ocean', 'shore', 'goa'], url: '/images/stays/hotel-5.webp' },
  { keywords: ['luxury', 'sunset', 'retreat', 'spa', 'island', 'cabana'], url: '/images/stays/hotel-6.webp' },
];

const ROOM_STAY_IMAGES: { keywords: string[]; url: string }[] = [
  { keywords: ['deluxe', 'garden', 'king', 'wood', 'tropical'], url: '/images/stays/room-1.webp' },
  { keywords: ['standard', 'executive', 'city', 'business', 'single', 'twin'], url: '/images/stays/room-2.webp' },
  { keywords: ['suite', 'royal', 'presidential', 'classic', 'luxury'], url: '/images/stays/room-3.webp' },
  { keywords: ['villa', 'beach', 'cottage', 'bungalow', 'sea', 'ocean'], url: '/images/stays/room-4.webp' },
  { keywords: ['view', 'mountain', 'balcony', 'terrace', 'lake', 'hill', 'deck'], url: '/images/stays/room-5.webp' },
  { keywords: ['family', 'studio', 'loft', 'penthouse', 'cabin', 'living'], url: '/images/stays/room-6.webp' },
];

function hashSeed(text: string): number {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash << 5) - hash + text.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function pickByKeywords(
  list: { keywords: string[]; url: string }[],
  seedKey: string,
  hint?: string,
  offset = 0,
): string {
  const normalizedHint = hint?.trim().toLowerCase() ?? '';
  if (normalizedHint && offset === 0) {
    const matched = list.find((entry) =>
      entry.keywords.some((kw) => normalizedHint.includes(kw)),
    );
    if (matched) {
      return matched.url;
    }
  }
  return list[(hashSeed(seedKey) + offset) % list.length].url;
}

export function normalizeSampleKey(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getSampleImageUrl(key: string): string {
  if (!USE_SAMPLE_IMAGES) {
    return '';
  }

  const normalized = normalizeSampleKey(key);
  if (!normalized) {
    return '';
  }

  if (normalized === 'hero') {
    return HERO_IMAGE.src;
  }

  if (normalized.startsWith('room-')) {
    const parts = normalized.split('-');
    const galleryIdx = parts.length >= 3 ? Number(parts[2]) - 1 : 0;
    const offset = Number.isFinite(galleryIdx) && galleryIdx > 0 ? galleryIdx : 0;
    return pickByKeywords(ROOM_STAY_IMAGES, `room-${parts[1] ?? normalized}`, undefined, offset);
  }

  if (normalized.startsWith('hotel-')) {
    const parts = normalized.split('-');
    const galleryIdx = parts.length >= 3 ? Number(parts[2]) - 1 : 0;
    const offset = Number.isFinite(galleryIdx) && galleryIdx > 0 ? galleryIdx : 0;
    return pickByKeywords(HOTEL_STAY_IMAGES, `hotel-${parts[1] ?? normalized}`, undefined, offset);
  }

  return pickByKeywords(HOTEL_STAY_IMAGES, normalized, normalized);
}

export function getHotelSampleKey(
  hotelId: number | string,
  galleryIndex?: number,
): string {
  return galleryIndex !== undefined
    ? `hotel-${hotelId}-${galleryIndex}`
    : `hotel-${hotelId}`;
}

export function getRoomSampleKey(
  roomId: number | string,
  galleryIndex?: number,
): string {
  return galleryIndex !== undefined
    ? `room-${roomId}-${galleryIndex}`
    : `room-${roomId}`;
}

export function getHotelSampleGallery(
  hotelId: number | string,
  count = 4,
  hotelNameHint?: string,
): { key: string; url: string }[] {
  if (!USE_SAMPLE_IMAGES) {
    return [];
  }
  const baseIdx = hashSeed(`hotel-${hotelId}`);
  const firstUrl = pickByKeywords(HOTEL_STAY_IMAGES, `hotel-${hotelId}`, hotelNameHint, 0);
  const firstPoolIdx = HOTEL_STAY_IMAGES.findIndex((item) => item.url === firstUrl);
  const startIdx = firstPoolIdx >= 0 ? firstPoolIdx : baseIdx % HOTEL_STAY_IMAGES.length;

  return Array.from({ length: count }, (_, idx) => {
    const key = getHotelSampleKey(hotelId, idx + 1);
    const url = HOTEL_STAY_IMAGES[(startIdx + idx) % HOTEL_STAY_IMAGES.length].url;
    return { key, url };
  });
}

export function getMatchedHotelFallback(
  hotelId: number | string,
  hotelName?: string,
): string {
  if (!USE_SAMPLE_IMAGES) {
    return '';
  }
  return pickByKeywords(HOTEL_STAY_IMAGES, `hotel-${hotelId}`, hotelName);
}

export function getMatchedRoomFallback(
  roomId: number | string,
  roomType?: string,
  galleryIndex = 0,
): string {
  if (!USE_SAMPLE_IMAGES) {
    return '';
  }
  return pickByKeywords(
    ROOM_STAY_IMAGES,
    `room-${roomId}`,
    roomType,
    galleryIndex,
  );
}
