export type UserRole = 'GUEST' | 'HOTEL_MANAGER';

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

export interface JwtPayload {
  sub?: string;
  roles?: string;
  iat?: number;
  exp?: number;
  [key: string]: unknown;
}
