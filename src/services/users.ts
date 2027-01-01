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
  // Backend PATCH /users/profile DTO expects "DateOfBirth" (capital D) while
  // GET /users/profile returns "dateOfBirth" (lowercase d).
  await apiClient.patch('/users/profile', {
    name: payload.name,
    DateOfBirth: payload.dateOfBirth,
    gender: payload.gender,
  });
}

export async function getMyBookings(): Promise<MyBookingItem[]> {
  const { data } = await apiClient.get<MyBookingItem[]>('/users/myBookings');
  return data;
}
