export interface HotelContactInfo {
  address: string | null;
  phoneNumber: string | null;
  email: string | null;
  location: string | null;
}

export interface Hotel {
  id: number;
  name: string;
  city: string;
  photos: string[] | null;
  amenities: string[] | null;
  contactInfo: HotelContactInfo | null;
  active: boolean;
}

export interface HotelSearchRequest {
  city: string;
  startDate: string;
  endDate: string;
  roomCount: number;
  page: number;
  size: number;
}

export interface HotelSearchResultItem {
  hotel: Hotel;
  price: number;
}

export interface HotelSearchResponse {
  content: HotelSearchResultItem[];
  totalPages: number;
  totalElements: number;
  number: number;
}

export interface Room {
  id: number;
  type: string;
  basePrice: number;
  photos: string[] | null;
  amenities: string[] | null;
  totalCount: number;
  capacity: number;
}

export interface HotelInfoResponse {
  hotel: Hotel;
  rooms: Room[];
}

export interface HotelMutationPayload {
  name: string;
  city: string;
  photos: string[];
  amenities: string[];
  contactInfo: {
    address: string;
    phoneNumber: string;
    email: string;
    location: string;
  };
  active: boolean;
}

export interface RoomMutationPayload {
  type: string;
  basePrice: number;
  photos: string[];
  amenities: string[];
  totalCount: number;
  capacity: number;
}
