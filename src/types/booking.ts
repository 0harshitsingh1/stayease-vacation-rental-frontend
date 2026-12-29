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

export interface MyBookingItem {
  id: number;
  hotelName: string;
  roomType: string;
  roomsCount: number;
  checkInDate: string;
  checkOutDate: string;
  createdAt: string;
  bookingStatus: BookingStatus | string;
  guests: GuestInput[] | null;
  amount: number;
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
