import { apiClient } from './client';
import type {
  Booking,
  BookingInitRequest,
  BookingPaymentSessionResponse,
  BookingStatusResponse,
  GuestInput,
} from '../types/booking';

export async function initBooking(payload: BookingInitRequest): Promise<Booking> {
  const { data } = await apiClient.post<Booking>('/bookings/init', payload);
  return data;
}

export async function addBookingGuests(
  bookingId: number,
  guests: GuestInput[],
): Promise<Booking> {
  const { data } = await apiClient.post<Booking>(
    `/bookings/${encodeURIComponent(String(bookingId))}/addGuests`,
    guests,
  );
  return data;
}

export async function initiateBookingPayment(
  bookingId: number,
): Promise<BookingPaymentSessionResponse> {
  // No request body per backend contract.
  const { data } = await apiClient.post<BookingPaymentSessionResponse>(
    `/bookings/${encodeURIComponent(String(bookingId))}/payments`,
  );
  return data;
}

export async function getBookingStatus(
  bookingId: number,
): Promise<BookingStatusResponse> {
  // No request body per backend contract.
  const { data } = await apiClient.post<BookingStatusResponse>(
    `/bookings/${encodeURIComponent(String(bookingId))}/status`,
  );
  return data;
}

export async function cancelBooking(bookingId: number): Promise<void> {
  // No request body; backend returns 204 No Content.
  await apiClient.post(`/bookings/${encodeURIComponent(String(bookingId))}/cancel`);
}
