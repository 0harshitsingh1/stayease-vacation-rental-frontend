// The backend spells this field "gander"; keep that exact spelling.
export type GuestGander = 'MALE' | 'FEMALE' | 'OTHER';

export interface GuestInput {
  name: string;
  gander: GuestGander;
  age: number;
}

export interface BookingInitRequest {
  hotelId: number;
  roomId: number;
  checkInDate: string;
  checkOutDate: string;
  roomsCount: number;
}

export type BookingStatus =
  | 'RESERVED'
  | 'GUEST_ADDED'
  | 'PAYMENT_PENDING'
  | 'CONFIRMED'
  | 'CANCELLED'
  | 'EXPIRED';

export interface Booking {
  id: number;
  roomsCount: number;
  checkInDate: string;
  checkOutDate: string;
  createdAt: string;
  bookingStatus: string;
  guests: GuestInput[] | null;
  amount: number;
}

export interface HotelContactInfo {
  address?: string | null;
  phoneNumber?: string | null;
  email?: string | null;
  location?: string | null;
}

export interface BookingChargeLine {
  stayDate: string;
  basePrice: number;
  surgeCharge: number;
  occupancyCharge: number;
  urgencyCharge: number;
  holidayCharge: number;
  total: number;
}

export interface MyBookingItem {
  id: number;
  hotelName: string;
  hotelCity?: string | null;
  hotelContactInfo?: HotelContactInfo | null;
  roomType: string;
  roomCapacity?: number | null;
  roomsCount: number;
  checkInDate: string;
  checkOutDate: string;
  createdAt: string;
  bookingStatus: BookingStatus | string;
  guests: GuestInput[] | null;
  amount: number;
  charges?: BookingChargeLine[] | null;
}

export interface BookingPaymentSessionResponse {
  sessionUrl: string;
}

export interface BookingStatusResponse {
  status: string;
}

export interface StoredBookingSnapshot {
  booking: Booking;
  hotelId?: number;
  hotelName?: string;
  roomType?: string;
}
