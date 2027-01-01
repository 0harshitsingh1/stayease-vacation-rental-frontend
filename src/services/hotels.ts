import { apiClient } from './client';
import type {
  HotelInfoResponse,
  HotelSearchRequest,
  HotelSearchResponse,
} from '../types/hotel';

export async function searchHotels(
  payload: HotelSearchRequest,
): Promise<HotelSearchResponse> {
  const { data } = await apiClient.post<HotelSearchResponse>(
    '/hotels/search',
    payload,
  );
  return data;
}

export async function getHotelInfo(
  hotelId: number | string,
): Promise<HotelInfoResponse> {
  const { data } = await apiClient.get<HotelInfoResponse>(
    `/hotels/${encodeURIComponent(String(hotelId))}/info`,
  );
  return data;
}
