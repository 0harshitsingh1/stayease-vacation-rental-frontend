export type UserRole = 'GUEST' | 'HOTEL_MANAGER';
export type ProfileGender = 'MALE' | 'FEMALE' | 'OTHER';

export interface SignupRequest {
  email: string;
  password: string;
  name: string;
  roles: UserRole;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthTokenResponse {
  accessToken: string;
}

export interface UserProfile {
  id: number;
  email: string;
  name: string;
  gender: string | null;
  dateOfBirth: string | null;
}

export interface UpdateProfileRequest {
  name: string;
  dateOfBirth: string;
  gender: ProfileGender;
}

export interface JwtPayload {
  sub?: string;
  roles?: string;
  iat?: number;
  exp?: number;
  [key: string]: unknown;
}
