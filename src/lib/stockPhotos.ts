// Free-to-use Unsplash hospitality photography URLs used for editorial Home
// sections and as tasteful fallbacks when backend records have no photos.

export const HERO_PHOTO = {
  url: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=2000&q=80',
  alt: 'Sunlit coastal resort terrace overlooking turquoise water at golden hour',
};

export const FALLBACK_HOTEL_PHOTOS: { url: string; alt: string }[] = [
  {
    url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
    alt: 'Warm boutique hotel courtyard and swimming pool at dusk',
  },
  {
    url: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80',
    alt: 'Tropical vacation resort villa surrounded by lush greenery',
  },
  {
    url: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80',
    alt: 'Grand boutique hotel facade illuminated warmly in the evening',
  },
  {
    url: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80',
    alt: 'Relaxing poolside lounge chairs at a serene getaway property',
  },
  {
    url: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80',
    alt: 'Open-air infinity pool terrace overlooking scenic hills',
  },
  {
    url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
    alt: 'Bright modern hotel suite with crisp linens and warm wood accents',
  },
];

export const FALLBACK_ROOM_PHOTOS: { url: string; alt: string }[] = [
  {
    url: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80',
    alt: 'Sunlit king bedroom with warm neutral tones and soft bedding',
  },
  {
    url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80',
    alt: 'Spacious contemporary suite bedroom with ambient lighting',
  },
  {
    url: 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1200&q=80',
    alt: 'Minimalist boutique room with cozy armchair and large windows',
  },
  {
    url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
    alt: 'Luxury guest room featuring warm timber finishes and balcony light',
  },
];

export function getFallbackHotelPhoto(seed: number | string): {
  url: string;
  alt: string;
} {
  const index = Math.abs(hashSeed(seed)) % FALLBACK_HOTEL_PHOTOS.length;
  return FALLBACK_HOTEL_PHOTOS[index];
}

export function getFallbackRoomPhoto(seed: number | string): {
  url: string;
  alt: string;
} {
  const index = Math.abs(hashSeed(seed)) % FALLBACK_ROOM_PHOTOS.length;
  return FALLBACK_ROOM_PHOTOS[index];
}

function hashSeed(seed: number | string): number {
  const text = String(seed);
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash << 5) - hash + text.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}

export interface DestinationShowcaseItem {
  city: string;
  region: string;
  tagline: string;
  photoUrl: string;
  photoAlt: string;
}

export const FEATURED_DESTINATIONS: DestinationShowcaseItem[] = [
  {
    city: 'Goa',
    region: 'West Coast',
    tagline: 'Sun-drenched villas, palm breezes & slow mornings',
    photoUrl:
      'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=80',
    photoAlt: 'Palm-lined sandy beach in Goa under soft coastal light',
  },
  {
    city: 'Jaipur',
    region: 'Rajasthan',
    tagline: 'Sandstone courtyards, heritage havelis & rooftop calm',
    photoUrl:
      'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1000&q=80',
    photoAlt: 'Warm pink sandstone architecture of Jaipur at sunset',
  },
  {
    city: 'Manali',
    region: 'Himachal Pradesh',
    tagline: 'Cedar cabins, crisp mountain air & valley views',
    photoUrl:
      'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1000&q=80',
    photoAlt: 'Snow-dusted Himalayan mountain peaks above pine valleys in Manali',
  },
  {
    city: 'Udaipur',
    region: 'Rajasthan',
    tagline: 'Lakeside suites glowing with evening lantern light',
    photoUrl:
      'https://images.unsplash.com/photo-1587295656906-b06dca8f2340?auto=format&fit=crop&w=1000&q=80',
    photoAlt: 'Historic lakeside palace architecture reflecting over water in Udaipur',
  },
  {
    city: 'Mumbai',
    region: 'Maharashtra',
    tagline: 'Design-forward city stays steps from the Arabian Sea',
    photoUrl:
      'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=1000&q=80',
    photoAlt: 'Warm evening coastal skyline of Mumbai',
  },
  {
    city: 'Rishikesh',
    region: 'Uttarakhand',
    tagline: 'Riverside retreats made for rest and morning stillness',
    photoUrl:
      'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1000&q=80',
    photoAlt: 'Tranquil Himalayan river valley surrounded by lush foothills',
  },
];
