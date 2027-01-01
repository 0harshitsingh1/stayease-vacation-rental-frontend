import type {
  HotelReport,
  RoomInventoryItem,
  UpdateRoomInventoryRequest,
} from '../types/admin';
import type { Booking } from '../types/booking';
import type {
  Hotel,
  HotelMutationPayload,
  Room,
  RoomMutationPayload,
} from '../types/hotel';
import { apiClient } from './client';

export async function getManagerHotels(): Promise<Hotel[]> {
  const response = await apiClient.get<Hotel[]>('/admin/hotels');
  return response.data;
}

export async function createManagerHotel(
  payload: HotelMutationPayload,
): Promise<Hotel> {
  const response = await apiClient.post<Hotel>('/admin/hotels', payload);
  return response.data;
}

export async function getManagerHotelById(
  hotelId: number | string,
): Promise<Hotel> {
  const response = await apiClient.get<Hotel>(
    `/admin/hotels/${encodeURIComponent(String(hotelId))}`,
  );
  return response.data;
}

export async function updateManagerHotel(
  hotelId: number | string,
  payload: HotelMutationPayload,
): Promise<Hotel> {
  const response = await apiClient.put<Hotel>(
    `/admin/hotels/${encodeURIComponent(String(hotelId))}`,
    payload,
  );
  return response.data;
}

export async function deleteManagerHotel(
  hotelId: number | string,
): Promise<void> {
  await apiClient.delete(
    `/admin/hotels/${encodeURIComponent(String(hotelId))}`,
  );
}

export async function getManagerHotelRooms(
  hotelId: number | string,
): Promise<Room[]> {
  const response = await apiClient.get<Room[]>(
    `/admin/hotels/${encodeURIComponent(String(hotelId))}/rooms`,
  );
  return response.data;
}

export async function createManagerRoom(
  hotelId: number | string,
  payload: RoomMutationPayload,
): Promise<Room> {
  const response = await apiClient.post<Room>(
    `/admin/hotels/${encodeURIComponent(String(hotelId))}/rooms`,
    payload,
  );
  return response.data;
}

export async function updateManagerRoom(
  hotelId: number | string,
  roomId: number | string,
  payload: RoomMutationPayload,
): Promise<Room> {
  const response = await apiClient.put<Room>(
    `/admin/hotels/${encodeURIComponent(String(hotelId))}/rooms/${encodeURIComponent(String(roomId))}`,
    payload,
  );
  return response.data;
}

export async function deleteManagerRoom(
  hotelId: number | string,
  roomId: number | string,
): Promise<void> {
  await apiClient.delete(
    `/admin/hotels/${encodeURIComponent(String(hotelId))}/rooms/${encodeURIComponent(String(roomId))}`,
  );
}

export async function getManagerHotelBookings(
  hotelId: number | string,
): Promise<Booking[]> {
  const response = await apiClient.get<Booking[]>(
    `/admin/hotels/${encodeURIComponent(String(hotelId))}/bookings`,
  );
  return response.data;
}

export async function getManagerHotelReport(
  hotelId: number | string,
  startDate: string,
  endDate: string,
): Promise<HotelReport> {
  const response = await apiClient.get<HotelReport>(
    `/admin/hotels/${encodeURIComponent(String(hotelId))}/reports`,
    {
      params: { startDate, endDate },
    },
  );
  return response.data;
}

export async function getRoomInventory(
  roomId: number | string,
): Promise<RoomInventoryItem[]> {
  const response = await apiClient.get<RoomInventoryItem[]>(
    `/admin/inventory/rooms/${encodeURIComponent(String(roomId))}`,
  );
  return response.data;
}

export async function updateRoomInventory(
  roomId: number | string,
  payload: UpdateRoomInventoryRequest,
): Promise<void> {
  // Always send all four fields: startDate, endDate, surgeFactor, closed.
  await apiClient.patch(
    `/admin/inventory/rooms/${encodeURIComponent(String(roomId))}`,
    {
      startDate: payload.startDate,
      endDate: payload.endDate,
      surgeFactor: payload.surgeFactor,
      closed: payload.closed,
    },
  );
}
