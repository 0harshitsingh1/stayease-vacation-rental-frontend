import { apiClient, refreshAccessToken } from './client';
import type {
  AuthTokenResponse,
  LoginRequest,
  SignupRequest,
  UserProfile,
} from '../types/auth';

export { refreshAccessToken };

export async function signupUser(payload: SignupRequest): Promise<UserProfile> {
  const { data } = await apiClient.post<UserProfile>('/auth/signup', payload);
  return data;
}

export async function loginUser(
  payload: LoginRequest,
): Promise<AuthTokenResponse> {
  const { data } = await apiClient.post<AuthTokenResponse>(
    '/auth/login',
    payload,
  );
  return data;
}

export async function logoutUser(): Promise<void> {
  // Authorization header is automatically omitted by apiClient for /auth/* endpoints.
  await apiClient.post('/auth/logout');
}
