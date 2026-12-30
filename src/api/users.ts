import { apiClient } from './client';
import type { UpdateProfileRequest, UserProfile } from '../types/auth';
import type { MyBookingItem } from '../types/booking';

export async function getUserProfile(): Promise<UserProfile> {
  const { data } = await apiClient.get<UserProfile>('/users/profile');
  return data;
}

export async function updateUserProfile(
  payload: UpdateProfileRequest,
): Promise<void> {
  await apiClient.patch('/users/profile', payload);
}

export async function getMyBookings(): Promise<MyBookingItem[]> {
  const { data } = await apiClient.get<MyBookingItem[]>('/users/myBookings');
  return data;
}
